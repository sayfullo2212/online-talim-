import { Router } from "express";
import {
  publicStats,
  publicCourses,
  publicCourseDetail,
  publicList,
  publicGetOne,
  publicReportSummary,
} from "./public.controller";
import { apiRateLimiter } from "../../middlewares/rateLimit.middleware";

const router = Router();

router.use(apiRateLimiter);

router.get("/stats", publicStats);
router.get("/courses", publicCourses);
router.get("/courses/:id", publicCourseDetail);
router.get("/reports/summary", publicReportSummary);
router.get("/cms/:entity", publicList);
router.get("/cms/:entity/:id", publicGetOne);

export default router;
