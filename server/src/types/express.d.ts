import { Organization } from "./../modules/models/organization.model";
import { User } from "../modules/models/user.model"; // or your user type
import { IUser } from "../modules/models/user.model";
import { Types } from "mongoose";

declare global {
   namespace Express {
      interface Request {
         user?: IUser;
         organization?: {
            id: Types.ObjectId; //  ObjectId
            role: "OWNER" | "ADMIN" | "MEMBER";
         };
      }
   }
}
