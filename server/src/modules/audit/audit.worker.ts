import dotenv from "dotenv";
dotenv.config();

import { Worker } from "bullmq";
import { redis } from "../../queues/redis";
import { AuditLog } from "../models/auditLog.model";
import mongoose from "mongoose";

import { Webhook } from "../models/webhook.model";
import { enqueueWebhook } from "../../webhooks/webhook.producer";

mongoose
   .connect(process.env.MONGO_URI!)
   .then(() => console.log("Worker connected to MongoDB"))
   .catch((err) => console.error("Mongo connection error in worker:", err));

new Worker(
   "audit-logs",
   async (job) => {
      console.log("Processing audit job:", job.name, job.data);

      const data = job.data;

      const audit = await AuditLog.create({
         organizationId: data.organizationId,
         actorId: data.actorId,
         action: data.action,
         entity: data.entity,
         metadata: data.metadata,
      });

      //new part added that is  webhook for audit logs
      // 2️⃣ Find matching webhooks

      // 1)Find all active webhooks for this organization that care about this audit action.
      // 2)For each webhook, enqueue a webhook job to Redis.
      // 3)The Webhook Worker will pick it up later and send the POST request.
      const webhooks = await Webhook.find({
         organizationId: audit.organizationId,
         events: audit.action,
         isActive: true,
      });

      console.log(
         "FOUND WEBHOOKS:",
         webhooks.map((w) => ({
            id: w._id.toString(),
            events: w.events,
            org: w.organizationId.toString(),
            url: w.url,
         })),
      );

      // 3️⃣ Enqueue webhook jobs
      for (const webhook of webhooks) {
         await enqueueWebhook({
            webhookId: webhook._id.toString(),
            event: audit.action,
            data: audit,
         });
      }
   },
   { connection: redis },
);
