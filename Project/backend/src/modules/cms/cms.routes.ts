import { Router } from "express";
import {
  getMeta,
  listEntities,
  getEntity,
  createEntity,
  updateEntity,
  deleteEntity,
  listCoursesForForm,
} from "./cms.controller";
import { manageAuthMiddleware } from "../../middlewares/auth.middleware";
import { roleMiddleware } from "../../middlewares/role.middleware";

const router = Router();

router.use(manageAuthMiddleware);

router.get("/meta", getMeta);
router.get("/helpers/courses", listCoursesForForm);
router.get("/:entity/:id", getEntity);
router.get("/:entity", listEntities);

router.post(
  "/:entity",
  roleMiddleware("ADMIN", "TEACHER"),
  createEntity,
);
router.put(
  "/:entity/:id",
  roleMiddleware("ADMIN", "TEACHER"),
  updateEntity,
);
router.delete("/:entity/:id", roleMiddleware("ADMIN"), deleteEntity);

export default router;
