import { auditQueue } from "./audit.queue";

export async function enqueueAuditLog(payload: {
   organizationId: any;
   actorId: any;
   action: string;
   entity: {
      type: string;
      id: any;
   };
   metadata?: Record<string, any>;
}) {
   await auditQueue.add("create-audit-log", payload, {
      attempts: 3,
      backoff: {
         type: "exponential",
         delay: 2000,
      },
      removeOnComplete: true,
      // removeOnFail: true
   });
}

// Important:
// This function should never throw in your service layer.
// Worst case → log + swallow.
