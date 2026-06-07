import { Request } from "express";
import { IUser } from "../modules/models/user.model";

export interface AuthenticatedRequest extends Request {
    user: IUser; // required here
}