import mongoose, { Schema, Model, Document, Types } from "mongoose";

export interface IProject extends Document {
   organizationId: Types.ObjectId;
   name: string;
   description: string;
   createdBy: Types.ObjectId;
   createdAt?: Date;
   updatedAt?: Date;
}

const projectSchema = new Schema<IProject>(
   {
      organizationId: {
         type: Types.ObjectId,
         ref: "Organization",
         required: true,
      },
      name: {
         type: String,
         required: true,
         trim: true,
      },
      description: {
         type: String,
         required: true,
         trim: true,
      },
      createdBy: {
         type: Types.ObjectId,
         ref: "User",
         required: true,
      },
   },
   {
      timestamps: true,
   },
);

// --- Index to enforce unique project names per organization ---
projectSchema.index({ organizationId: 1, name: 1 }, { unique: true });

export const Project: Model<IProject> = mongoose.model<IProject>(
   "Project",
   projectSchema,
);
