import { Request, Response, NextFunction } from "express";
import { Organization } from "../../modules/models/organization.model";
import { Membership } from "../../modules/models/membership.model";
import mongoose from "mongoose";
import { AuthenticatedRequest } from "../../types/authenticated-request";


// The core problem we are solving with this middleware

/**Your app is multi-tenant.

That means:

One user can belong to many organizations

Every request must answer:

❓ Which organization is this request for?

❓ Is the user allowed to act in that organization?

❓ What role does the user have there?

This middleware answers all three */

/**What this middleware actually does (in plain English)
“Before the request reaches the controller, figure out
which organization the request is for,
verify the user belongs to it,
and attach that info to the request.”

It does NOT:

create organizations

fetch org data for responses

perform business logic

It only establishes context + authorization */

export const attachOrganization = async (
   req: Request,
   res: Response,
   next: NextFunction,
) => {
   try {
      const organizationId = req.header("X-Organization-Id");
      if (!organizationId || !mongoose.Types.ObjectId.isValid(organizationId)) {
         return res.status(400).json({ message: "Invalid organization ID" });
      }

      // // Check that the organization exists
      // const organization = await Organization.findById(organizationId).lean();
      // if (!organization) {
      //    return res.status(404).json({ message: "Organization not found" });
      // }

      if (!req.user) {
         return res.status(401).json({ message: "Unauthorized" });
      }

      const user = req.user;
      // Check that the user belongs to this organization
      const membership = await Membership.findOne({
         userId: user._id,
         organizationId: organizationId,
         status: "ACTIVE",
      });

      if (!membership) {
         return res
            .status(403)
            .json({ message: "Access denied. You are not a member" });
      }

      // Attach organization to request
      req.organization = {
         id: membership.organizationId, // ObjectId ✅
         role: membership.role,
      };

      next();
   } catch (error: any) {
      return res.status(500).json({ message: error.message });
   }
};
