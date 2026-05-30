import { Router } from "express";
import {
  getByCourseController,
  uploadMaterialController,
  deleteMaterialController,
} from "./material.controller";
import { manageAuthMiddleware } from "../../middlewares/auth.middleware";
import { roleMiddleware } from "../../middlewares/role.middleware";
import { uploadMaterial } from "../../middlewares/upload.middleware";

const router = Router();

router.get("/course/:courseId", getByCourseController);

router.post(
  "/",
  manageAuthMiddleware,
  roleMiddleware("ADMIN", "TEACHER"),
  uploadMaterial.single("file"),
  uploadMaterialController,
);

router.delete(
  "/:id",
  manageAuthMiddleware,
  roleMiddleware("ADMIN", "TEACHER"),
  deleteMaterialController,
);

export default router;
