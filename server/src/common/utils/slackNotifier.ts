// utils/slackNotifier.ts
import { IncomingWebhook } from "@slack/webhook";

const url = process.env.SLACK_WEBHOOK_URL!;
export const slackNotifier = new IncomingWebhook(url);

export async function sendDLQAlert(
   webhookId: string,
   webhookUrl: string,
   attempts: number,
   error: string,
) {
   await slackNotifier.send({
      text: ` Webhook failed repeatedly and moved to DLQ
Webhook ID: ${webhookId}
URL: ${webhookUrl}
Attempts: ${attempts}
Last Error: ${error}`,
   });
}
