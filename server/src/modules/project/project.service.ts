import { ApiError } from "../../common/utils/ApiError";
import { Project } from "../models/project.model";
import { Types } from "mongoose";

import { enforceProjectLimit } from "../billing/subscription.service";

export const projectService = async (
   name: string,
   description: string,
   userId: Types.ObjectId,
   organizationId: Types.ObjectId,
) => {
   if (!name || !name.trim()) {
      throw new ApiError(400, "Project name is required");
   }

   if (!organizationId) {
      throw new ApiError(400, "Organization ID is missing");
   }

   //limit enforcement
   await enforceProjectLimit(organizationId);

   const project = new Project({
      name,
      description,
      createdBy: userId,
      organizationId,
   });
   await project.save();
   return project;
};

export const listProjectsService = async (
   organizationId: Types.ObjectId,
   skip = 0,
   limit = 10,
) => {
   if (!organizationId) {
      throw new ApiError(400, "Organization ID is missing");
   }
   const projects = await Project.find({ organizationId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
   return projects;
};
