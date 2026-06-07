import mongoose, { Types } from "mongoose";
import { ApiError } from "../../common/utils/ApiError";
import { Task } from "../models/task.model";
import { Project } from "../models/project.model";
import { Membership } from "../models/membership.model";
import { createAuditLog } from "../audit/audit.service";
import { enqueueAuditLog } from "../audit/audit.producer";

// 1. Validate input
// 2. Verify project belongs to org
// 3. Verify assignee is org member
// 4. Verify actor is org member
// 5. Authorization:
//    - ADMIN / OWNER → allow
//    - MEMBER → only if assignedTo === createdBy
// 6. Create task with createdBy = actor

export async function taskService(
   projectId: string,
   title: string,
   assignedTo: Types.ObjectId,
   status: string,
   organizationId: Types.ObjectId,
   createdBy: Types.ObjectId,
) {
   const ALLOWED_STATUS = ["TODO", "IN_PROGRESS", "DONE"] as const;
   type TaskStatus = (typeof ALLOWED_STATUS)[number];

   function isValidStatus(value: string): value is TaskStatus {
      return ALLOWED_STATUS.includes(value as TaskStatus);
   }

   if (status && !isValidStatus(status)) {
      throw new ApiError(400, "Invalid task status");
   }

   if (!title || !title.trim()) {
      throw new ApiError(400, "Task title is required");
   }
   if (!organizationId) {
      throw new ApiError(400, "Organization context missing");
   }

   // Validate assignedTo
   if (!assignedTo || !mongoose.Types.ObjectId.isValid(assignedTo)) {
      throw new ApiError(400, "Invalid assignedTo ID");
   }

   // Validate projectId
   if (!projectId || Array.isArray(projectId)) {
      throw new ApiError(400, "Invalid project ID");
   }

   if (!mongoose.Types.ObjectId.isValid(projectId)) {
      throw new ApiError(400, "Invalid project ID");
   }
   //1)task must belong to project AND org
   const project = await Project.findOne({ _id: projectId, organizationId });

   if (!project) {
      throw new ApiError(404, "Project not found");
   }

   //2)assigned user must be org member
   const user = await Membership.findOne({
      userId: assignedTo,
      organizationId,
   });
   console.log(user);
   if (!user) {
      throw new ApiError(404, "User not found");
   }

   //3)assigned user must be org member
   const assignedByUser = await Membership.findOne({
      organizationId,
      userId: createdBy,
   });

   if (!assignedByUser) {
      throw new ApiError(404, "User not found");
   }
   //4)if assigner is member then can only assign to himself
   if (
      assignedByUser.role === "MEMBER" &&
      assignedTo.toString() !== createdBy.toString()
   ) {
      throw new ApiError(403, "Members can only assign tasks to themselves");
   }
   //5)if assigner is admin or owner then can create task and assign to anyone

   const task = await Task.create({
      projectId,
      organizationId,
      title,
      assignedTo,
      status,
      createdBy,
   });

   await createAuditLog({
      organizationId,
      actorId: createdBy,
      action: "task.created",
      entity: {
         type: "TASK",
         id: task._id,
      },
      metadata: {
         projectId,
         assignedTo,
         status,
      },
   });
   return task;
}

export async function listTaskService(
   projectId: string,
   organizationId: Types.ObjectId,
) {
   const project = await Project.findOne({ _id: projectId, organizationId });
   if (!project) throw new ApiError(404, "Project not found");

   const tasks = await Task.find({ projectId, organizationId }).lean();

   return tasks;
}

export async function listSingleTaskService(
   taskId: string,
   organizationId: Types.ObjectId,
   projectId: string,
) {
   const project = await Project.findOne({ _id: projectId, organizationId });
   if (!project) throw new ApiError(404, "Project not found");
   const task = await Task.findOne({
      _id: taskId,
      organizationId,
      projectId,
   }).lean();
   if (!task) throw new ApiError(404, "Task not found");
   return task;
}

export async function updateTaskStatusService(
   taskId: string,
   organizationId: Types.ObjectId,
   projectId: string,
   newStatus: string,
   createdBy: Types.ObjectId,
) {
   /**STEP-1 */
   //    validate task exists in org
   // enforce role rules
   // enforce status transition
   // update task
   // write audit log

   // 1. Fetch task by taskId + projectId + organizationId
   // 2. If not found → 404
   // 3. If MEMBER and task.assignedTo !== actor → 403
   // 4. Validate newStatus
   // 5. Validate transition (TODO → IN_PROGRESS → DONE)
   // 6. Update task status
   // 7. Create audit log:
   //    action: "task.status_changed"
   //    metadata:
   //      from: oldStatus
   //      to: newStatus

   if (!organizationId) {
      throw new ApiError(400, "Organization context missing");
   }

   // Validate projectId
   if (!projectId || Array.isArray(projectId)) {
      throw new ApiError(400, "Invalid project ID");
   }

   if (!mongoose.Types.ObjectId.isValid(taskId)) {
      throw new ApiError(400, "Invalid task ID");
   }

   const task = await Task.findOne({ _id: taskId, organizationId, projectId });

   if (!task) {
      throw new ApiError(404, "Task not found");
   }

   const actor = await Membership.findOne({
      userId: createdBy,
      organizationId,
   });

   if (!actor) {
      throw new ApiError(403, "Not a member of this organization");
   }

   if (actor.role === "MEMBER") {
      if (task.assignedTo.toString() !== actor.userId.toString()) {
         throw new ApiError(403, "Members can only update their own tasks");
      }
   }

   // ADMIN explicitly allowed

   // If you want to log what changed, you must snapshot the old value before mutation.
   const previousStatus = task.status;

   // If frontend sends lowercase accidentally,
   const normalizedStatus = newStatus.toUpperCase();

   if (
      normalizedStatus !== "TODO" &&
      normalizedStatus !== "IN_PROGRESS" &&
      normalizedStatus !== "DONE"
   ) {
      throw new ApiError(400, "Invalid status");
   }

   // if (task.status === "TODO" && normalizedStatus === "IN_PROGRESS") {
   //    task.status = "IN_PROGRESS";
   // } else if (task.status === "IN_PROGRESS" && normalizedStatus === "DONE") {
   //    task.status = "DONE";
   // } else {
   //    throw new ApiError(400, "Invalid status transition");
   // }

   type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

   const STATUS_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
      TODO: ["IN_PROGRESS"],
      IN_PROGRESS: ["DONE"],
      DONE: ["TODO"], //TESTING PURPOSE//MAKE ARRAY EMPTY LATER
   };

   if (!STATUS_TRANSITIONS[task.status].includes(normalizedStatus)) {
      throw new ApiError(400, "Invalid status transition");
   }

   task.status = normalizedStatus;

   await task.save();

   //before
   // await createAuditLog({
   //    organizationId,
   //    actorId: createdBy,
   //    action: "task.status_changed",
   //    entity: {
   //       type: "TASK",
   //       id: task._id,
   //    },
   //    metadata: {
   //       projectId,
   //       from: previousStatus,
   //       to: normalizedStatus,
   //    },
   // });

   // after:
   enqueueAuditLog({
      organizationId,
      actorId: createdBy,
      action: "task.status_changed",
      entity: { type: "TASK", id: task._id },
      metadata: {
         projectId,
         from: previousStatus,
         to: normalizedStatus,
      },
      //Request is now non-blocking.
   });
   return task;
}
