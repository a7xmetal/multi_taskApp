import { User } from "../../modules/models/user.model";
import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../../modules/auth/auth.service";

import { IUser } from "../../modules/models/user.model"; // Import IUser type

interface UserInfo {
   userId: string;
}
export const authenticate = async (
   req: Request & { user?: IUser }, // Explicitly type req with user property
   res: Response,
   next: NextFunction,
) => {
   try {
      const token =
         req.cookies?.accessToken ||
         req.header("Authorization")?.replace("Bearer ", "");

      if (!token) {
         return res.status(401).json({ message: "No access token provided" });
      }

      const decodedToken = verifyAccessToken(token) as UserInfo;

      const user = await User.findById(decodedToken.userId).select("-password");
      if (!user) {
         return res.status(401).json({ message: "Invalid token" });
      }

      req.user = user;
      next();
   } catch (error: any) {
      return res.status(401).json({ message: error.message || "Unauthorized" });
   }
};
