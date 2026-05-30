"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUserController = exports.updateUserController = exports.listUsersController = void 0;
const user_service_1 = require("./user.service");
const listUsersController = async (req, res) => {
    try {
        const role = typeof req.query.role === "string" ? req.query.role : undefined;
        const users = await (0, user_service_1.getAllUsers)(role);
        res.json({
            success: true,
            users,
            stats: {
                total: users.length,
                active: users.filter((u) => u.status === "active").length,
                blocked: users.filter((u) => u.status === "blocked").length,
            },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.listUsersController = listUsersController;
const updateUserController = async (req, res) => {
    try {
        const id = String(req.params.id ?? "");
        const user = await (0, user_service_1.updateUser)(id, req.body);
        res.json({
            success: true,
            message: "Foydalanuvchi yangilandi",
            user,
        });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
exports.updateUserController = updateUserController;
const deleteUserController = async (req, res) => {
    try {
        const id = String(req.params.id ?? "");
        await (0, user_service_1.deleteUser)(id);
        res.json({
            success: true,
            message: "Foydalanuvchi o‘chirildi",
        });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
exports.deleteUserController = deleteUserController;
