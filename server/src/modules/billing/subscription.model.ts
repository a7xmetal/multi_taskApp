import mongoose, { Schema, Types, Document } from "mongoose";
import { PlanName } from "./plan.config";

export interface IOrganizationSubscription extends Document {
   organizationId: Types.ObjectId;
   stripeCustomerId?: string;
   plan: PlanName;
   status: "ACTIVE" | "PAST_DUE" | "CANCELED";
   currentPeriodEnd?: Date;
   createdAt: Date;
   updatedAt: Date;
}

const subscriptionSchema = new Schema<IOrganizationSubscription>(
   {
      organizationId: {
         type: Schema.Types.ObjectId,
         ref: "Organization",
         required: true,
         unique: true, // one subscription per org
         index: true,
      },
      stripeCustomerId: {
         type: String,
      },
      plan: {
         type: String,
         enum: ["FREE", "PRO"],
         required: true,
         default: "FREE",
      },
      status: {
         type: String,
         enum: ["ACTIVE", "PAST_DUE", "CANCELED"],
         default: "ACTIVE",
      },
      currentPeriodEnd: {
         type: Date,
      },
   },
   { timestamps: true },
);

export const OrganizationSubscription =
   mongoose.model<IOrganizationSubscription>(
      "OrganizationSubscription",
      subscriptionSchema,
   );
