"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCourseController = exports.deleteCourseController = exports.enrollCourseController = exports.getCourseStudentsController = exports.getMyCoursesController = exports.getCourseDetailController = exports.getCoursesController = exports.createCourseController = void 0;
const course_service_1 = require("./course.service");
const createCourseController = async (req, res) => {
    try {
        const authReq = req;
        const role = authReq.user?.role;
        const teacherIdRaw = role === "TEACHER" ? authReq.user?.id : req.body.teacherId;
        const teacherId = teacherIdRaw || undefined;
        const teacher = role === "TEACHER"
            ? authReq.user?.fullName
            : req.body.teacher || undefined;
        const course = await (0, course_service_1.createCourse)({
            ...req.body,
            price: Number(req.body.price),
            duration: req.body.duration ? Number(req.body.duration) : undefined,
            teacherId,
            teacher,
        });
        res.status(201).json({
            message: "Kurs yaratildi",
            course,
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message,
        });
    }
};
exports.createCourseController = createCourseController;
const getCoursesController = async (_req, res) => {
    try {
        const courses = await (0, course_service_1.getAllCourses)(true);
        res.json({
            courses,
        });
    }
    catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};
exports.getCoursesController = getCoursesController;
const getCourseDetailController = async (req, res) => {
    try {
        const id = String(req.params.id ?? "");
        const course = await (0, course_service_1.getCourseById)(id);
        if (!course) {
            return res.status(404).json({ message: "Kurs topilmadi" });
        }
        res.json({ success: true, course });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getCourseDetailController = getCourseDetailController;
const getMyCoursesController = async (req, res) => {
    try {
        const authReq = req;
        const user = authReq.user;
        const courses = await (0, course_service_1.getMyCourses)(user.id, user.role);
        res.json({
            success: true,
            courses,
            role: user.role,
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getMyCoursesController = getMyCoursesController;
const getCourseStudentsController = async (req, res) => {
    try {
        const authReq = req;
        const id = String(req.params.id ?? "");
        const course = await (0, course_service_1.getCourseById)(id);
        if (!course) {
            return res.status(404).json({ message: "Kurs topilmadi" });
        }
        if (authReq.user?.role === "TEACHER" && course.teacherId !== authReq.user.id) {
            return res.status(403).json({ message: "Faqat o‘z kursingizni ko‘rishingiz mumkin" });
        }
        const students = await (0, course_service_1.getCourseStudents)(id);
        res.json({
            success: true,
            course: {
                id: course.id,
                title: course.title,
                studentsCount: course._count.enrollments,
            },
            students,
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getCourseStudentsController = getCourseStudentsController;
const enrollCourseController = async (req, res) => {
    try {
        const authReq = req;
        const id = String(req.params.id ?? "");
        const enrollment = await (0, course_service_1.enrollStudent)(id, authReq.user.id);
        res.status(201).json({
            success: true,
            message: "Kursga yozildingiz",
            enrollment,
        });
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
};
exports.enrollCourseController = enrollCourseController;
const deleteCourseController = async (req, res) => {
    try {
        const id = String(req.params.id ?? "");
        const course = await (0, course_service_1.deleteCourse)(id);
        res.json({
            message: "Kurs o‘chirildi",
            course,
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message,
        });
    }
};
exports.deleteCourseController = deleteCourseController;
const updateCourseController = async (req, res) => {
    try {
        const authReq = req;
        const id = String(req.params.id ?? "");
        const course = await (0, course_service_1.getCourseById)(id);
        if (!course) {
            return res.status(404).json({ message: "Kurs topilmadi" });
        }
        if (authReq.user?.role === "TEACHER" && course.teacherId !== authReq.user.id) {
            return res.status(403).json({ message: "Faqat o‘z kursingizni tahrirlashingiz mumkin" });
        }
        const payload = authReq.user?.role === "TEACHER"
            ? {
                ...req.body,
                teacherId: authReq.user.id,
                teacher: authReq.user.fullName,
            }
            : req.body;
        const updatedCourse = await (0, course_service_1.updateCourse)(id, payload);
        res.status(200).json({
            message: "Kurs yangilandi",
            course: updatedCourse,
        });
    }
    catch (error) {
        res.status(400).json({
            message: "Kursni yangilashda xatolik",
        });
    }
};
exports.updateCourseController = updateCourseController;
