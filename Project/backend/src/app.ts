import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import helmet from "helmet";
import morgan from "morgan";

import courseRoutes from "./modules/course/course.routes";
import authRoutes from "./modules/auth/auth.routes";
import statsRoutes from "./modules/stats/stats.routes";
import userRoutes from "./modules/user/user.routes";
import materialRoutes from "./modules/material/material.routes";
import cmsRoutes from "./modules/cms/cms.routes";
import publicRoutes from "./modules/public/public.routes";
import {
  manageAuthMiddleware,
  AuthRequest,
} from "./middlewares/auth.middleware";
import { errorMiddleware } from "./middlewares/error.middleware";
import { apiRateLimiter } from "./middlewares/rateLimit.middleware";

dotenv.config();

const app = express();

const FRONTEND_ORIGIN = process.env.FRONTEND_URL || "http://localhost:5000";

app.use(
  cors({
    origin: [FRONTEND_ORIGIN, "http://127.0.0.1:5000", "http://localhost:5500"],
    credentials: true,
  }),
);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
  }),
);
app.use(morgan("dev"));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

const adminPathCandidates = [
  path.resolve(process.cwd(), "frontend", "admin"),
  path.resolve(process.cwd(), "..", "frontend", "admin"),
  path.resolve(__dirname, "../../frontend/admin"),
];
const adminPath =
  adminPathCandidates.find((candidate) => fs.existsSync(candidate)) ??
  adminPathCandidates[0];
app.use("/admin", express.static(adminPath));

const frontendRootCandidates = [
  path.resolve(process.cwd(), "frontend"),
  path.resolve(process.cwd(), "..", "frontend"),
  path.resolve(__dirname, "../../frontend"),
];
const frontendRoot =
  frontendRootCandidates.find((candidate) => fs.existsSync(candidate)) ??
  frontendRootCandidates[0];
app.use("/frontend", express.static(frontendRoot));

/** Asosiy sahifa — ochiq ko'rish paneli (sayt) */
app.get("/", (_req, res) => {
  res.redirect("/admin/index.html");
});

/** Eski login — boshqarish loginiga yo'naltirish */
app.get("/admin/login.html", (_req, res) => {
  res.redirect("/admin/manage/login.html");
});

app.use("/api", apiRateLimiter);

/** Ochiq API — autentifikatsiyasiz (faqat READ) */
app.use("/api/public", publicRoutes);

/** Himoyalangan API */
app.use("/api/auth", authRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/cms", cmsRoutes);
app.use("/api/users", userRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/materials", materialRoutes);

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "Online ta'lim platformasi backend ishlayapti",
    version: "2.0.0",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/profile", manageAuthMiddleware, (req: AuthRequest, res) => {
  res.json({ success: true, user: req.user });
});

app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Marshrut topilmadi" });
});

app.use(errorMiddleware);

export default app;
