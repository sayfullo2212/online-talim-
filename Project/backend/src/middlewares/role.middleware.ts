import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware";

export const roleMiddleware = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Avtorizatsiya talab qilinadi",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Sizda bu amalni bajarishga ruxsat yo‘q",
      });
    }

    next();
  };
};