"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const course_controller_1 = require("./course.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const role_middleware_1 = require("../../middlewares/role.middleware");
const router = (0, express_1.Router)();
/** Ochiq ko'rish — faqat faol kurslar (legacy, public API tavsiya etiladi) */
router.get("/", course_controller_1.getCoursesController);
router.get("/my", auth_middleware_1.authMiddleware, course_controller_1.getMyCoursesController);
router.get("/:id/students", auth_middleware_1.manageAuthMiddleware, (0, role_middleware_1.roleMiddleware)("ADMIN", "TEACHER"), course_controller_1.getCourseStudentsController);
router.get("/:id", auth_middleware_1.authMiddleware, course_controller_1.getCourseDetailController);
router.post("/:id/enroll", auth_middleware_1.authMiddleware, (0, role_middleware_1.roleMiddleware)("STUDENT"), course_controller_1.enrollCourseController);
router.post("/", auth_middleware_1.manageAuthMiddleware, (0, role_middleware_1.roleMiddleware)("ADMIN", "TEACHER"), course_controller_1.createCourseController);
router.delete("/:id", auth_middleware_1.manageAuthMiddleware, (0, role_middleware_1.roleMiddleware)("ADMIN"), course_controller_1.deleteCourseController);
router.put("/:id", auth_middleware_1.manageAuthMiddleware, (0, role_middleware_1.roleMiddleware)("ADMIN", "TEACHER"), course_controller_1.updateCourseController);
exports.default = router;
