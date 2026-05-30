import { Router } from "express";
import { register, login, me, updatePassword } from "./auth.controller";
import {
  authMiddleware,
  manageAuthMiddleware,
} from "../../middlewares/auth.middleware";
import { loginRateLimiter } from "../../middlewares/rateLimit.middleware";

const router = Router();

router.post("/register", register);
router.post("/login", loginRateLimiter, login);

router.get("/me", authMiddleware, me);
router.post("/change-password", authMiddleware, updatePassword);

export default router;
