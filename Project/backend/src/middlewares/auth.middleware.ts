import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
    email: string;
    fullName: string;
    scope?: string;
  };
}

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Token topilmadi",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "secret_key",
    ) as AuthRequest["user"];

    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Token noto‘g‘ri yoki muddati tugagan",
    });
  }
};

/** Boshqarish paneli — faqat ADMIN / TEACHER */
export const manageAuthMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  authMiddleware(req, res, () => {
    const role = req.user?.role;
    const allowed = role === "ADMIN" || role === "TEACHER";

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "Boshqarish paneliga ruxsat yo‘q",
      });
    }
    next();
  });
};
