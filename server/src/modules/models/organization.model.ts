import mongoose, { Schema, Model, Document } from "mongoose";

interface IOrganization extends Document {
   name: string;
   status: "ACTIVE" | "SUSPENDED";
   createdAt: Date;
   updatedAt: Date;
}

const organizationSchema = new Schema<IOrganization>(
   {
      name: {
         type: String,
         required: true,
         trim: true,
      },
      status: {
         type: String,
         enum: ["ACTIVE", "SUSPENDED"],
         default: "ACTIVE",
      },
   },
   {
      timestamps: true,
   },
);

export const Organization: Model<IOrganization> = mongoose.model<IOrganization>(
   "Organization",
   organizationSchema,
);
