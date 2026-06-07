import { Queue } from "bullmq";
import { redis } from "../queues/redis";

export const webhookQueue = new Queue("webhooks", {
   connection: redis,
});
