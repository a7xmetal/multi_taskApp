import mongoose, { Types } from "mongoose";
import { Organization } from "../models/organization.model";
import { Membership } from "../models/membership.model";
import { ApiError } from "../../common/utils/ApiError";

import { OrganizationSubscription } from "../billing/subscription.model";

export async function createOrganizationService(
   name: string,
   userId: mongoose.Types.ObjectId,
) {
   if (!name || !name.trim()) {
      throw new ApiError(400, "Organization name is required");
   }

   const session = await mongoose.startSession(); //get session object
   session.startTransaction();

   try {
      // 1️⃣ Create organization
      const org = await Organization.create([{ name }], { session });
      const organization = org[0];

      // 2️⃣ Create membership
      const membership = new Membership({
         userId,
         organizationId: organization._id,
         role: "OWNER",
         status: "ACTIVE",
      });

      await membership.save({ session });

      // 3️⃣ Create subscription
      const subscription = new OrganizationSubscription({
         organizationId: organization._id,
         plan: "FREE",
         status: "ACTIVE",
      });
      await subscription.save({ session });

      // 3️⃣ Commit transaction
      await session.commitTransaction();
      return organization;
   } catch (err) {
      await session.abortTransaction();
      throw err;
   } finally {
      session.endSession();
   }
}

export async function listMyOrganizationsService(userId: Types.ObjectId) {
   const memberships = await Membership.find({ userId, status: "ACTIVE" }) //we use status so that INVITED users wont see organizations COZ Invited ≠ member yet
      .sort({ createdAt: -1 })
      .populate("organizationId");
   return memberships.map((m) => m.organizationId);
}
