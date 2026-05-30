import { Router } from "express";

import {
  createCourseController,
  getCoursesController,
  deleteCourseController,
  updateCourseController,
  getCourseDetailController,
  getMyCoursesController,
  getCourseStudentsController,
  enrollCourseController,
} from "./course.controller";

import { authMiddleware, manageAuthMiddleware } from "../../middlewares/auth.middleware";
import { roleMiddleware } from "../../middlewares/role.middleware";

const router = Router();

/** Ochiq ko'rish — faqat faol kurslar (legacy, public API tavsiya etiladi) */
router.get("/", getCoursesController);

router.get("/my", authMiddleware, getMyCoursesController);
router.get("/:id/students", manageAuthMiddleware, roleMiddleware("ADMIN", "TEACHER"), getCourseStudentsController);
router.get("/:id", authMiddleware, getCourseDetailController);
router.post("/:id/enroll", authMiddleware, roleMiddleware("STUDENT"), enrollCourseController);

router.post(
  "/",
  manageAuthMiddleware,
  roleMiddleware("ADMIN", "TEACHER"),
  createCourseController,
);

router.delete(
  "/:id",
  manageAuthMiddleware,
  roleMiddleware("ADMIN"),
  deleteCourseController,
);

router.put(
  "/:id",
  manageAuthMiddleware,
  roleMiddleware("ADMIN", "TEACHER"),
  updateCourseController,
);

export default router;
