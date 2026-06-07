import { Request, Response } from "express";
import { projectService, listProjectsService } from "./project.service";
import { asyncHandler } from "../../common/utils/asyncHandler";
import { ApiResponse } from "../../common/utils/ApiResponse";
import { AuthenticatedRequest } from "../../types/authenticated-request";

export const projectController = asyncHandler(
   async (req: AuthenticatedRequest, res: Response) => {
      const { name, description } = req.body;
      const userId = req.user._id;
      const organizationId = req.organization!.id;
      const project = await projectService(
         name,
         description,
         userId,
         organizationId,
      );
      res.status(201).json(new ApiResponse("Project created", project));
   },
);

export const listProjectsController = asyncHandler(
   async (req: Request, res: Response) => {
      const organizationId = req.organization!.id;

      // Pagination query params
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const skip = (page - 1) * limit;
      const projects = await listProjectsService(organizationId, skip, limit);

      res.status(200).json(new ApiResponse("Projects listed", projects));
   },
);
