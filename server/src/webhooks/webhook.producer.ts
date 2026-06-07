import { webhookQueue } from "./webhook.queue";

export async function enqueueWebhook(payload: {
   webhookId: string;
   event: string;
   data: any;
}) {
   await webhookQueue.add("send-webhook", payload, {
      attempts: 5,
      backoff: {
         type: "exponential",
         delay: 3000,
      },
      removeOnComplete: true,
   });
}
