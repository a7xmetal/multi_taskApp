import { Schema, model, Types, Document } from "mongoose";

export interface IWebhook extends Document {
   organizationId: Types.ObjectId;
   url: string;
   events: string[]; // ["task.created", "task.status_changed"]
   secret: string; // for signature verification
   isActive: boolean;
   createdAt: Date;
}

const webhookSchema = new Schema<IWebhook>(
   {
      organizationId: {
         type: Schema.Types.ObjectId,
         ref: "Organization",
         required: true,
         index: true,
      },
      url: {
         type: String,
         required: true,
      },
      events: {
         type: [String],
         required: true,
      },
      secret: {
         type: String,
         required: true,
      },
      isActive: {
         type: Boolean,
         default: true,
      },
   },
   { timestamps: true },
);

export const Webhook = model<IWebhook>("Webhook", webhookSchema);
