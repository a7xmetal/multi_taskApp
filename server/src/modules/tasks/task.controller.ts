import { Request, Response } from "express";
import { asyncHandler } from "../../common/utils/asyncHandler";
import { ApiResponse } from "../../common/utils/ApiResponse";
import {
   taskService,
   listTaskService,
   listSingleTaskService,
   updateTaskStatusService,
} from "./task.service";
import { ApiError } from "../../common/utils/ApiError";
import { AuthenticatedRequest } from "../../types/authenticated-request";

export const taskController = asyncHandler(
   async (req: AuthenticatedRequest, res: Response) => {
      //   const projectId = req.params.projectId as string;\

      let { projectId } = req.params;
      if (!projectId || Array.isArray(projectId)) {
         throw new ApiError(403, "Invalid project ID");
      }

      const { title, assignedTo, status } = req.body;
      const createdBy = req.user._id;
      const task = await taskService(
         projectId,
         title,
         assignedTo,
         status,
         req.organization!.id,
         createdBy,
      );
      res.status(201).json(new ApiResponse("Task created", task));
   },
);

export const listTaskController = asyncHandler(
   async (req: AuthenticatedRequest, res: Response) => {
      const projectId = req.params.projectId as string;

      const tasks = await listTaskService(projectId, req.organization!.id);
      res.status(200).json(new ApiResponse("Tasks found", tasks));
   },
);

export const listSingleTaskController = asyncHandler(
   async (req: AuthenticatedRequest, res: Response) => {
      const projectId = req.params.projectId as string;
      const taskId = req.params.taskId as string;

      const tasks = await listSingleTaskService(
         taskId,
         req.organization!.id,
         projectId,
      );
      res.status(200).json(new ApiResponse("Tasks found", tasks));
   },
);

export const updateTaskStatusController = asyncHandler(
   async (req: AuthenticatedRequest, res: Response) => {
      const taskId = req.params.taskId as string;
      // const organizationId = req.organization?.id;
      const projectId = req.params.projectId as string;

      const newStatus = req.body.status;
      const createdBy = req.user._id;
      const task = await updateTaskStatusService(
         taskId,
         req.organization!.id,
         projectId,
         newStatus,
         createdBy,
      );
      res.status(200).json(new ApiResponse("Task updated", task));
   },
);
