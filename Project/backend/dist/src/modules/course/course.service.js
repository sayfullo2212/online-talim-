"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCourse = exports.deleteCourse = exports.enrollStudent = exports.getCourseStudents = exports.getMyCourses = exports.getCourseById = exports.getAllCourses = exports.createCourse = void 0;
const prisma_1 = __importDefault(require("../../config/prisma"));
const createCourse = async (data) => {
    return prisma_1.default.course.create({ data });
};
exports.createCourse = createCourse;
const getAllCourses = async (publicOnly = false) => {
    const courses = await prisma_1.default.course.findMany({
        where: publicOnly ? { status: "active" } : undefined,
        orderBy: { createdAt: "desc" },
        include: {
            _count: { select: { enrollments: true } },
        },
    });
    return courses.map(({ _count, ...course }) => ({
        ...course,
        students: _count.enrollments,
    }));
};
exports.getAllCourses = getAllCourses;
const getCourseById = async (id) => {
    return prisma_1.default.course.findUnique({
        where: { id },
        include: {
            _count: { select: { enrollments: true, materials: true, tests: true } },
            materials: {
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    title: true,
                    type: true,
                    url: true,
                    duration: true,
                    description: true,
                    createdAt: true,
                },
            },
            tasks: {
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    title: true,
                    description: true,
                    dueDate: true,
                    maxScore: true,
                    status: true,
                },
            },
            tests: {
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    title: true,
                    type: true,
                    duration: true,
                    passingScore: true,
                    status: true,
                },
            },
        },
    });
};
exports.getCourseById = getCourseById;
const getMyCourses = async (userId, role) => {
    if (role === "ADMIN") {
        return (0, exports.getAllCourses)(false);
    }
    if (role === "TEACHER") {
        const courses = await prisma_1.default.course.findMany({
            where: { teacherId: userId },
            include: {
                _count: { select: { enrollments: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        return courses.map(({ _count, ...course }) => ({
            ...course,
            students: _count.enrollments,
        }));
    }
    const enrollments = await prisma_1.default.enrollment.findMany({
        where: { userId },
        include: {
            course: {
                include: {
                    _count: { select: { enrollments: true } },
                },
            },
        },
        orderBy: { createdAt: "desc" },
    });
    return enrollments.map(({ course }) => {
        const { _count, ...rest } = course;
        return {
            ...rest,
            students: _count.enrollments,
        };
    });
};
exports.getMyCourses = getMyCourses;
const getCourseStudents = async (courseId) => {
    const enrollments = await prisma_1.default.enrollment.findMany({
        where: { courseId },
        include: {
            user: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    role: true,
                    status: true,
                    createdAt: true,
                    lastLoginAt: true,
                },
            },
        },
        orderBy: { createdAt: "desc" },
    });
    return enrollments.map((item) => ({
        id: item.id,
        enrolledAt: item.createdAt,
        user: item.user,
    }));
};
exports.getCourseStudents = getCourseStudents;
const enrollStudent = async (courseId, userId) => {
    const course = await prisma_1.default.course.findUnique({ where: { id: courseId } });
    if (!course || course.status !== "active") {
        throw new Error("Kurs topilmadi yoki faol emas");
    }
    const existing = await prisma_1.default.enrollment.findUnique({
        where: { userId_courseId: { userId, courseId } },
    });
    if (existing) {
        return existing;
    }
    return prisma_1.default.enrollment.create({
        data: { userId, courseId },
    });
};
exports.enrollStudent = enrollStudent;
const deleteCourse = async (id) => {
    const course = await prisma_1.default.course.delete({
        where: { id },
    });
    return course;
};
exports.deleteCourse = deleteCourse;
const updateCourse = async (id, data) => {
    const course = await prisma_1.default.course.update({
        where: { id },
        data,
    });
    return course;
};
exports.updateCourse = updateCourse;
