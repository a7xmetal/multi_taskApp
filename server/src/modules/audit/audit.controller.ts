// Creating a read-only endpoint.
import { Request, Response } from "express";
import { ApiResponse } from "../../common/utils/ApiResponse";
import { asyncHandler } from "../../common/utils/asyncHandler";
import { AuditLog } from "../models/auditLog.model";

export const listAuditLogs = asyncHandler(async (req: Request, res: Response) => {
  const organizationId = req.organization!.id;

  const logs = await AuditLog.find({ organizationId })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  res.status(200).json(new ApiResponse("Audit logs", logs));
});
