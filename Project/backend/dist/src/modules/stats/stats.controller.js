"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getReportStats = exports.getStats = void 0;
const prisma_1 = __importDefault(require("../../config/prisma"));
const getStats = async (_req, res) => {
    try {
        const [users, courses, tests, enrollments, news, materials, certificates, notifications, forumTopics, libraryResources,] = await Promise.all([
            prisma_1.default.user.count(),
            prisma_1.default.course.count(),
            prisma_1.default.test.count(),
            prisma_1.default.enrollment.count(),
            prisma_1.default.news.count(),
            prisma_1.default.material.count(),
            prisma_1.default.certificate.count(),
            prisma_1.default.notification.count(),
            prisma_1.default.forumTopic.count(),
            prisma_1.default.libraryResource.count(),
        ]);
        res.json({
            users,
            courses,
            tests,
            enrollments,
            news,
            materials,
            certificates,
            notifications,
            forumTopics,
            libraryResources,
            issues: 0,
            server: "Ishlayapti",
            database: "Ulandi",
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getStats = getStats;
const getReportStats = async (_req, res) => {
    try {
        const courses = await prisma_1.default.course.findMany({
            include: { _count: { select: { enrollments: true, materials: true, tests: true } } },
        });
        const certCount = await prisma_1.default.certificate.count();
        const activities = await prisma_1.default.activityLog.findMany({
            take: 20,
            orderBy: { createdAt: "desc" },
            include: { user: { select: { fullName: true } } },
        });
        res.json({
            courses: courses.map((c) => ({
                id: c.id,
                title: c.title,
                teacher: c.teacher,
                category: c.category,
                createdAt: c.createdAt,
                students: c._count.enrollments,
                materials: c._count.materials,
                tests: c._count.tests,
                status: c.status,
            })),
            certificates: certCount,
            activities,
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getReportStats = getReportStats;
