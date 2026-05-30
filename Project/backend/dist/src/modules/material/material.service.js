"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteMaterial = exports.createMaterial = exports.getMaterialsByCourse = void 0;
const prisma_1 = __importDefault(require("../../config/prisma"));
const getMaterialsByCourse = async (courseId) => {
    return prisma_1.default.material.findMany({
        where: { courseId },
        orderBy: { createdAt: "desc" },
    });
};
exports.getMaterialsByCourse = getMaterialsByCourse;
const createMaterial = async (title, type, url, courseId, description) => {
    const course = await prisma_1.default.course.findUnique({ where: { id: courseId } });
    if (!course) {
        throw new Error("Kurs topilmadi");
    }
    return prisma_1.default.material.create({
        data: { title, type, url, courseId, description },
    });
};
exports.createMaterial = createMaterial;
const deleteMaterial = async (id) => {
    return prisma_1.default.material.delete({ where: { id } });
};
exports.deleteMaterial = deleteMaterial;
