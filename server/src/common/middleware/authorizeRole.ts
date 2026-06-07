import { Request, Response, NextFunction } from "express";

// Define all possible roles in your system
export type Role = "OWNER" | "ADMIN" | "MEMBER";

// Middleware
export const authorizeRole = (allowedRoles: Role[]) => {
   return (req: Request, res: Response, next: NextFunction) => {
      if (!req.organization || !allowedRoles.includes(req.organization.role)) {
         return res
            .status(403)
            .json({
               message:
                  "Access denied – insufficient permissions or missing organization context",
            });
      }
      next();
   };
};

// export const authorizeRole = (allowedRoles: string[]) => {
//    return (
//       req: Request & { organization: { role: string } },
//       res: Response,
//       next: NextFunction,
//    ) => {
//       if (!req.organization || !allowedRoles.includes(req.organization.role)) {
//          return res.status(403).json({ message: "Access denied" });
//       }
//       next();
//    };
// };
