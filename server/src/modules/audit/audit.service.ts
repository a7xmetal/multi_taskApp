// We never create logs directly inside services.

// Create a tiny abstraction.

import { Types } from "mongoose";
import { AuditLog } from "../models/auditLog.model";

interface CreateAuditLogParams{
     organizationId: Types.ObjectId;
  actorId: Types.ObjectId;
  action: string;
  entity: {
    type: "TASK" | "PROJECT" | "USER";
    id: Types.ObjectId;
  };
  metadata?: Record<string, any>;
}

export async function createAuditLog(params: CreateAuditLogParams) {
  return AuditLog.create(params);
}


// Why?

// One place to change behavior later
// Easy to add queues/webhooks later
// Keeps services clean