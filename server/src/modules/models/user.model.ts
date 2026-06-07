import mongoose, { Schema, Model, Document, InferSchemaType } from "mongoose";

export interface IUser extends Document {
   username: string;
   email: string;
   password: string;
   isEmailVerified: boolean;
   status: "active" | "suspended";
   createdAt: Date;
   updatedAt: Date;
}

const userSchema = new Schema<IUser>(
   {
      username: {
         type: String,
         required: true,
         trim: true,
      },
      email: {
         type: String,
         required: true,
         unique: true,
         trim: true,
      },
      password: {
         type: String,
         required: true,
      },
      isEmailVerified: {
         type: Boolean,
         default: false,
      },
      status: {
         type: String,
         enum: ["active", "suspended"],
         default: "active",
      },
   },
   {
      timestamps: true,
   },
);
// userSchema.index({ email: 1 }, { unique: true });

export type User = InferSchemaType<typeof userSchema>;

export const User: Model<IUser> = mongoose.model<IUser>("Auth", userSchema);
