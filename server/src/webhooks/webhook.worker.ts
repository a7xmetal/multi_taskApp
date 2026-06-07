import { Worker } from "bullmq";
import axios from "axios";
import crypto from "crypto";
import { webhookQueue } from "./webhook.queue";
import { Webhook } from "../modules/models/webhook.model";
import { redis } from "../queues/redis";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { WebhookDelivery } from "../modules/models/webhookDelivery.model";
import { webhookDLQ } from "./webhook.dlq";
import { sendDLQAlert } from "../common/utils/slackNotifier";
dotenv.config();

/**
 * Worker lifecycle:
 * 1. Receives webhook job
 * 2. Loads webhook config
 * 3. Creates / updates delivery record
 * 4. Signs payload
 * 5. Sends request
 * 6. Updates delivery status
 * 7. Throws on failure → BullMQ retries
 */

// 1)Worker listens for webhook jobs in Redis.
// 2)Gets job data (which webhook, which event, what payload).
// 3)Loads webhook configuration from DB.
// 4)Prepares payload and generates security signature.
// 5)Sends the POST request to the customer URL.
// 6)Done! If it fails, BullMQ can retry the job automatically.

mongoose
   .connect(process.env.MONGO_URI!)
   .then(() => console.log("Worker connected to MongoDB"))
   .catch((err) => console.error("Mongo connection error in worker:", err));

console.log("🔥 WEBHOOK WORKER BOOTED");

new Worker(
   "webhooks",
   async (job) => {
      console.log("📦 WEBHOOK JOB RECEIVED:", job.data);

      const { webhookId, event, data } = job.data;

      const webhook = await Webhook.findById(webhookId);
      if (!webhook || !webhook.isActive) {
         console.log(" Webhook missing or inactive");
         return;
      }

      /**
       * Use ONE stable payload string
       * (important for signature verification)
       */
      const payload = {
         id: job.id, //unique id so that idempotency works
         event,
         data,
         timestamp: new Date().toISOString(),
      };
      const payloadString = JSON.stringify(payload);

      //consolelogs
      console.log("🌍 Sending webhook to:", webhook.url);
      console.log("📨 Payload:", JSON.stringify(payload, null, 2));

      const signature = crypto
         .createHmac("sha256", webhook.secret)
         .update(JSON.stringify(payload))
         .digest("hex");

      //1) Create delivery record First
      //2) Initialize with: attempts = 1, status = FAILED (assume failure by default)
      //3) On each retry: Increment attempts, update lastError and/or responseStatus
      /**
       * CREATE or UPDATE delivery record
       * - Same document across retries
       * - Attempts increment correctly
       */

      const delivery = await WebhookDelivery.findOneAndUpdate(
         // 🔑 Create or update delivery record for this job:
         // - If a record for this webhook + jobId exists → increment attempts (retry)
         // - If no record exists → create it with initial values (first attempt)
         // - `$setOnInsert` ensures defaults only apply on creation
         // - Using upsert guarantees atomic, retry-safe behavior
         { webhookId, jobId: job.id }, // 🔑 identity
         {
            $inc: { attempts: 1 },
            $setOnInsert: {
               webhookId,
               jobId: job.id,
               event,
               status: "FAILED", // assume failure
            },
         },
         { upsert: true, new: true },
      );

      /**
       * Hard stop after max retries
       */
      if (delivery.attempts > 5) {
         console.error(" Max retries reached for webhook:", webhook.url);
         //1) move job to DLQ
         await webhookDLQ.add("failed-webhook", job.data);

         //2)optionally disable webhook in db
         webhook.isActive = false;
         await webhook.save();

         //3)send alert to Slack (or any notification)
         await sendDLQAlert(
            webhook.id,
            webhook.url,
            delivery.attempts,
            delivery.lastError,
         );

         // Stop further processing
         return;
      }

      try {
         const response = await axios.post(webhook.url, payloadString, {
            headers: {
               "X-Webhook-Signature": signature,
               "Content-Type": "application/json",
            },
            timeout: 5000,
         });

         //2) only 2xx = success
         if (response.status >= 200 && response.status < 300) {
            delivery.status = "SUCCESS";
            delivery.responseStatus = response.status;
            delivery.responseBody = JSON.stringify(response.data);
            delivery.lastError = "";
            await delivery.save();
            return;
         }
         console.log("✅ Webhook delivered. Status:", response.status);

         // non-2xx response
         throw new Error(`Non-2xx response: ${response.status}`);
      } catch (err: any) {
         // 3️⃣ Failure path
         delivery.status = "FAILED";
         delivery.lastError = err.message;
         delivery.responseStatus = err.response?.status;
         await delivery.save();

         throw err; // IMPORTANT → allows BullMQ retries
      }
   },
   { connection: redis },
);
