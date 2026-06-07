import { Webhook } from "../modules/models/webhook.model";
import { ApiError } from "../common/utils/ApiError";
import crypto from "crypto";

export async function webHookService(organizationId: string) {
   // Organization.findById is now redundant, Since attachOrganization already guarantees org existence, you can safely remove:
   //    const organization = await Organization.findById(organizationId);

   //    if (!organization) {
   //       throw new ApiError(404, "Organization not found");
   //    }

   const webhooks = await Webhook.find({ organizationId, isActive: true });
   return webhooks;
}

export async function createWebhookService(data: any, organizationId: string) {
   const { url, events } = data;
   /*what this does::
    1)Validates URL → only accepts proper HTTP/HTTPS links.
    2)Validates events → ensures at least one event is selected.
    3)Generates secret server-side → secure, random, not client-provided.
    4)Saves webhook → in DB with isActive: true.
    5)Returns safe info → without exposing the secret unnecessarily. 
   */

   const existing = await Webhook.findOne({
      organizationId,
      url,
      isActive: true,
   });
   if (existing) {
      throw new ApiError(
         400,
         "Webhook URL already exists for this organization",
      );
   }

   //1)validate url
   let parsedUrl: URL;
   try {
      parsedUrl = new URL(url);
   } catch {
      throw new ApiError(400, "Invalid URL format");
   }

   if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      throw new ApiError(400, "URL must be http or https");
   }

   // 2️)Validate events
   if (!events || !Array.isArray(events) || events.length === 0) {
      throw new ApiError(400, "Must select at least one event");
   }

   //3) validate allowed events
   const ALLOWED_EVENTS = [
      "task.created",
      "task.status_changed",
      "project.created",
   ];
   if (!events.every((e) => ALLOWED_EVENTS.includes(e))) {
      throw new ApiError(400, "One or more events are invalid");
      //1)events.every(...) → checks every event in the array.
      //2)ALLOWED_EVENTS.includes(e) → ensures the event is one of the allowed ones.
      //3)If any event is not allowed, throw an error → prevent creation.
   }

   //4)generate secret server-side
   const secret = crypto.randomBytes(32).toString("hex"); //256-bit secret

   const webhook = await Webhook.create({
      organizationId,
      url,
      events,
      secret,
      isActive: true,
   });
   //    return webhook;
   return {
      id: webhook._id.toString(),
      url: webhook.url,
      events: webhook.events,
      organizationId: webhook.organizationId,
      isActive: webhook.isActive,
      createdAt: webhook.createdAt,
   };
}

export async function deleteWebhookService(
   webhookId: string,
   organizationId: string,
) {
   //    const webhook = await Webhook.findByIdAndDelete(webhookId);
   const webhook = await Webhook.updateOne(
      { _id: webhookId, organizationId },
      { isActive: false },
   );
   if (webhook.matchedCount === 0) throw new ApiError(404, "Webhook not found");
   // .matchedCount → number of documents matched by the query
   // .modifiedCount → number of documents actually updated
   return webhook;
}
