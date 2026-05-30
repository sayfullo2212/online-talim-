"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.publicGetOne = exports.publicReportSummary = exports.publicList = exports.publicCourseDetail = exports.publicCourses = exports.publicStats = void 0;
const prisma_1 = __importDefault(require("../../config/prisma"));
const course_service_1 = require("../course/course.service");
const publicEntities_1 = require("../../config/publicEntities");
function toSingleString(value) {
    if (typeof value === "string")
        return value;
    if (Array.isArray(value) && typeof value[0] === "string")
        return value[0];
    return undefined;
}
function getDelegate(entity) {
    const delegate = prisma_1.default[entity];
    if (!delegate)
        throw new Error("Modul topilmadi");
    return delegate;
}
const publicStats = async (_req, res) => {
    try {
        const [courses, news, tests, libraryResources] = await Promise.all([
            prisma_1.default.course.count({ where: { status: "active" } }),
            prisma_1.default.news.count({ where: { status: "published" } }),
            prisma_1.default.test.count({ where: { status: "active" } }),
            prisma_1.default.libraryResource.count({ where: { status: "active" } }),
        ]);
        res.json({
            success: true,
            courses,
            news,
            tests,
            libraryResources,
            users: 0,
            issues: 0,
            server: "Ishlayapti",
            database: "Ulandi",
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.publicStats = publicStats;
const publicCourses = async (_req, res) => {
    try {
        const courses = await prisma_1.default.course.findMany({
            where: { status: "active" },
            orderBy: { createdAt: "desc" },
            include: { _count: { select: { enrollments: true } } },
        });
        res.json({
            success: true,
            courses: courses.map(({ _count, ...c }) => ({
                ...c,
                students: _count.enrollments,
            })),
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.publicCourses = publicCourses;
const publicCourseDetail = async (req, res) => {
    try {
        const course = await (0, course_service_1.getCourseById)(String(req.params.id ?? ""));
        if (!course || course.status !== "active") {
            return res.status(404).json({ message: "Kurs topilmadi" });
        }
        res.json({
            success: true,
            course: {
                ...course,
                materials: course.materials,
                tasks: course.tasks,
                tests: course.tests,
            },
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.publicCourseDetail = publicCourseDetail;
const publicList = async (req, res) => {
    try {
        const entity = String(req.params.entity ?? "");
        if (!publicEntities_1.PUBLIC_ENTITIES.has(entity)) {
            return res.status(403).json({
                message: "Bu ma'lumot ochiq ko'rish uchun mavjud emas",
            });
        }
        const delegate = getDelegate(entity);
        const baseWhere = (0, publicEntities_1.getPublicWhere)(entity);
        const queryWhere = { ...baseWhere };
        const meta = await Promise.resolve().then(() => __importStar(require("../../config/entities"))).then((m) => m.resolveEntity(entity));
        if (meta?.filters) {
            for (const key of meta.filters) {
                const val = toSingleString(req.query[key]);
                if (typeof val === "string" && val)
                    queryWhere[key] = val;
            }
        }
        const orderBy = entity === "quickMenuItem" || entity === "siteOverview"
            ? { order: "asc" }
            : { createdAt: "desc" };
        const items = await delegate.findMany({ where: queryWhere, orderBy });
        res.json({ success: true, items, total: items.length, entity });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.publicList = publicList;
const publicReportSummary = async (_req, res) => {
    try {
        const courses = await prisma_1.default.course.findMany({
            where: { status: "active" },
            include: { _count: { select: { enrollments: true, materials: true, tests: true } } },
        });
        const certCount = await prisma_1.default.certificate.count({
            where: { status: "active" },
        });
        const activities = await prisma_1.default.activityLog.findMany({
            take: 15,
            orderBy: { createdAt: "desc" },
            select: { action: true, entityType: true, createdAt: true },
        });
        res.json({
            success: true,
            courses: courses.map((c) => ({
                id: c.id,
                title: c.title,
                students: c._count.enrollments,
                materials: c._count.materials,
                tests: c._count.tests,
                status: c.status,
            })),
            certificates: certCount,
            activities,
            userStats: {
                total: await prisma_1.default.user.count(),
                message: "Batafsil foydalanuvchi ma'lumotlari faqat boshqarish panelida",
            },
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.publicReportSummary = publicReportSummary;
const publicGetOne = async (req, res) => {
    try {
        const entity = String(req.params.entity ?? "");
        const id = String(req.params.id ?? "");
        if (!publicEntities_1.PUBLIC_ENTITIES.has(entity)) {
            return res.status(403).json({ message: "Ruxsat yo‘q" });
        }
        const delegate = getDelegate(entity);
        const item = (await delegate.findUnique({ where: { id } }));
        if (!item) {
            return res.status(404).json({ message: "Topilmadi" });
        }
        res.json({ success: true, item });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.publicGetOne = publicGetOne;
