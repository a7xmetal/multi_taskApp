import { organization } from './../organizations/organization.controller';
import mongoose, { Schema, Types, Document } from "mongoose";

export interface IAuditLog extends Document {
    organizationId: Types.ObjectId;
  actorId: Types.ObjectId;          // who did it
    action: string;                   // "task.created", "task.assigned"
    entity: {
    type: "TASK" | "PROJECT" | "USER";
        id: Types.ObjectId;
    };
   metadata?: Record<string, any>;   // optional context
    createdAt: Date;
    updatedAt: Date;

}

const auditLogSchema = new Schema<IAuditLog>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    actorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    entity: {
      type: {
        type: String,
        required: true,
        enum: ["TASK", "PROJECT", "USER"],
      },
      id: {
        type: Schema.Types.ObjectId,
        required: true,
      },
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const AuditLog = mongoose.model<IAuditLog>(
  "AuditLog",
  auditLogSchema
);