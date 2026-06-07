import { Queue } from "bullmq";
import { redis } from "../../queues/redis";

export const auditQueue = new Queue("audit-logs", {
   connection: redis,
});
