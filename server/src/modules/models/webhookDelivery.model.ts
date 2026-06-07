import { Schema, model, Types, Document } from "mongoose";

export interface IWebhookDelivery extends Document {
   webhookId: Types.ObjectId;
   event: string;
   status: "SUCCESS" | "FAILED";
   responseStatus: number;
   responseBody: string;
   attempts: number;
   lastError: string;
   createdAt: Date;
   updatedAt: Date;
}

const webhookDeliverySchema = new Schema<IWebhookDelivery>(
   {
      webhookId: {
         type: Schema.Types.ObjectId,
         ref: "Webhook",
         required: true,
      },
      event: {
         type: String,
         required: true,
      },
      status: {
         type: String,
         enum: ["SUCCESS", "FAILED"],
         required: true,
      },
      responseStatus: {
         type: Number,
         default: 0,
      },
      responseBody: {
         type: String,
         default: "",
      },
      attempts: {
         type: Number,
         required: true,
      },
      lastError: {
         type: String,
         default: "",
      },
   },
   { timestamps: true },
);

webhookDeliverySchema.index({ webhookId: 1 }, { unique: true });

export const WebhookDelivery = model<IWebhookDelivery>(
   "WebhookDelivery",
   webhookDeliverySchema,
);

// webhookId	    string/ObjectId	        Which webhook this delivery is for
// event	        string	                Which event triggered this webhook (e.g., USER_SIGNUP)
// status	        enum `                      "SUCCESS"	"FAILED"`
// responseStatus	number	            HTTP status code from the webhook (e.g., 200, 500)
// responseBody	    string	                The response body from the webhook server
// attempts	        number	                    How many times this webhook delivery has been attempted
// lastError	       string	T               he last error message if it failed
