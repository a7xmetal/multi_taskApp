import { Types } from "mongoose";
import { OrganizationSubscription } from "./subscription.model";
import { PLANS } from "./plan.config";
import { ApiError } from "../../common/utils/ApiError";
import { Project } from "../models/project.model";

export async function getOrgSubscription(organizationId: Types.ObjectId) {
   const subscription = await OrganizationSubscription.findOne({
      organizationId,
   });

   if (!subscription) {
      throw new ApiError(500, "Subscription not found");
   }

   if (subscription.status !== "ACTIVE") {
      throw new ApiError(403, "Subscription is not active");
   }

   if (!isSubscriptionActive(subscription)) {
      throw new ApiError(403, "Subscription is not active");
   }

   const planConfig = PLANS[subscription.plan];

   return {
      subscription,
      planConfig,
   };
}

export async function enforceProjectLimit(organizationId: Types.ObjectId) {
   const { planConfig } = await getOrgSubscription(organizationId);

   const currentProjectCount = await Project.countDocuments({
      organizationId,
   });

   if (currentProjectCount >= planConfig.limits.maxProjects) {
      throw new ApiError(
         403,
         `Project limit reached for ${planConfig.name} plan,Upgrade to PRO to create more projects.`,
      );
   }
}

//check if subscription is active
export function isSubscriptionActive(subscription: any) {
   // return subscription?.status === "ACTIVE" && new Date() <= subscription?.currentPeriodEnd;
   if (subscription.status !== "ACTIVE") return false;
   if (subscription.currentPeriodEnd &&
      new Date(subscription.currentPeriodEnd) <= new Date()
   ) return false;
   return true;
}