import { Request, Response } from "express";
import mongoose from "mongoose";
import {
   createOrganizationService,
   listMyOrganizationsService,
} from "./organization.service";
import { asyncHandler } from "../../common/utils/asyncHandler";
import { ApiResponse } from "../../common/utils/ApiResponse";
import { AuthenticatedRequest } from "../../types/authenticated-request";

export const organization = asyncHandler(
   async (req: AuthenticatedRequest, res: Response) => {
      const { name } = req.body;
      const userId = new mongoose.Types.ObjectId(req.user._id);
      const organization = await createOrganizationService(name, userId);
      // res.status(201).json({
      //    id: organization._id,
      //    name: organization.name,
      //    status: organization.status,
      //    createdAt: organization.createdAt,
      //    message: "Organization created",
      // });
      res.status(201).json(
         new ApiResponse("Organization created", {
            id: organization._id,
            name: organization.name,
            status: organization.status,
            createdAt: organization.createdAt,
         }),
      );
   },
);
export const getOrganization = asyncHandler(
   async (req: AuthenticatedRequest, res: Response) => {
      const userId = new mongoose.Types.ObjectId(req.user._id);
      const organizations = await listMyOrganizationsService(userId);
      res.status(200).json(
         new ApiResponse("Organizations fetched", organizations),
      );
   },
);
