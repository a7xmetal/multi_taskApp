import mongoose, { Schema, Model, Document, Types } from "mongoose";

export interface IMembership extends Document {
   userId: Types.ObjectId;
   organizationId: Types.ObjectId;
   role: "OWNER" | "ADMIN" | "MEMBER";
   status: "INVITED" | "ACTIVE";
   createdAt: Date;
   updatedAt: Date;
}

const membershipSchema = new Schema<IMembership>(
   {
      userId: {
         type: mongoose.Schema.Types.ObjectId,
         ref: "User",
         required: true,
      },
      organizationId: {
         type: mongoose.Schema.Types.ObjectId,
         ref: "Organization",
         required: true,
      },

      role: {
         type: String,
         enum: ["OWNER", "ADMIN", "MEMBER"],
         default: "MEMBER",
      },
      status: {
         type: String,
         enum: ["INVITED", "ACTIVE"],
         default: "INVITED",
      },
   },

   {
      timestamps: true,
   },
);

// Create a unique index on userId and organizationId so that there can be only one membership per user and organization
membershipSchema.index({ userId: 1, organizationId: 1 }, { unique: true });

export const Membership: Model<IMembership> = mongoose.model<IMembership>(
   "Membership",
   membershipSchema,
);
