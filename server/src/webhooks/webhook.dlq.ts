import { Queue } from "bullmq";
import { redis } from "../queues/redis";

export const webhookDLQ = new Queue("webhooks-dlq", {
   connection: redis,
});
