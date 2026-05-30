import { Router } from "express";
import {
  listUsersController,
  updateUserController,
  deleteUserController,
} from "./user.controller";
import { manageAuthMiddleware } from "../../middlewares/auth.middleware";
import { roleMiddleware } from "../../middlewares/role.middleware";

const router = Router();

router.use(manageAuthMiddleware, roleMiddleware("ADMIN"));

router.get("/", listUsersController);
router.patch("/:id", updateUserController);
router.delete("/:id", deleteUserController);

export default router;
