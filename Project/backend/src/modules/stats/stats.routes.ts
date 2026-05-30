import { Router } from "express";
import { getStats, getReportStats } from "./stats.controller";
import { manageAuthMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

router.use(manageAuthMiddleware);

router.get("/", getStats);
router.get("/reports", getReportStats);

export default router;
