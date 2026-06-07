import mongoose, { Schema, Model, Document, Types } from "mongoose";

export interface ITask extends Document {
   projectId: Types.ObjectId;
   organizationId: Types.ObjectId;
   title: string;
   assignedTo: Types.ObjectId;
   createdBy: Types.ObjectId;
   status: "TODO" | "IN_PROGRESS" | "DONE";
}

const taskSchema = new Schema<ITask>(
   {
      projectId: {
         type: Types.ObjectId,
         ref: "Project",
         required: true,
      },
      organizationId: {
         type: Types.ObjectId,
         ref: "Organization",
         required: true,
      },
      title: {
         type: String,
         required: true,
         trim: true,
      },
      assignedTo: {
         type: Types.ObjectId,
         ref: "User",
         required: true,
      },
      createdBy: {
         type: Types.ObjectId,
         ref: "User",
         required: true,
      },
      status: {
         type: String,
         enum: ["TODO", "IN_PROGRESS", "DONE"],
         default: "TODO",
      },
   },
   {
      timestamps: true,
   },
);

export const Task: Model<ITask> = mongoose.model<ITask>("Task", taskSchema);
