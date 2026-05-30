"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUser = exports.updateUser = exports.getAllUsers = void 0;
const prisma_1 = __importDefault(require("../../config/prisma"));
const getAllUsers = async (role) => {
    const where = role && role !== "all"
        ? { role: role.toUpperCase() }
        : {};
    return prisma_1.default.user.findMany({
        where,
        select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            status: true,
            createdAt: true,
        },
        orderBy: { createdAt: "desc" },
    });
};
exports.getAllUsers = getAllUsers;
const updateUser = async (id, data) => {
    const updateData = {};
    if (data.fullName)
        updateData.fullName = data.fullName;
    if (data.status)
        updateData.status = data.status;
    if (data.role) {
        updateData.role = data.role.toUpperCase();
    }
    return prisma_1.default.user.update({
        where: { id },
        data: updateData,
        select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            status: true,
            createdAt: true,
        },
    });
};
exports.updateUser = updateUser;
const deleteUser = async (id) => {
    return prisma_1.default.user.delete({
        where: { id },
        select: { id: true, email: true },
    });
};
exports.deleteUser = deleteUser;
