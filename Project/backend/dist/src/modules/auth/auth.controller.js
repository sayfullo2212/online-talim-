"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updatePassword = exports.me = exports.login = exports.register = void 0;
const auth_service_1 = require("./auth.service");
const register = async (req, res) => {
    try {
        const { fullName, email, password, role } = req.body;
        if (role === "ADMIN" && process.env.NODE_ENV === "production") {
            return res.status(403).json({
                message: "ADMIN rolini ochiq ro‘yxatdan o‘tish orqali yaratib bo‘lmaydi",
            });
        }
        const user = await (0, auth_service_1.registerUser)(fullName, email, password, role);
        res.status(201).json({
            success: true,
            message: "Ro‘yxatdan o‘tish muvaffaqiyatli",
            user,
        });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
exports.register = register;
const login = async (req, res) => {
    try {
        const { email, password, type = "admin" } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email va parol majburiy",
            });
        }
        const result = await (0, auth_service_1.loginUser)(email, password, type === "student" || type === "teacher" ? type : "admin");
        res.status(200).json({
            success: true,
            message: "Tizimga muvaffaqiyatli kirildi",
            ...result,
        });
    }
    catch (error) {
        res.status(401).json({ success: false, message: error.message });
    }
};
exports.login = login;
const me = async (req, res) => {
    try {
        const user = await (0, auth_service_1.getUserById)(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "Foydalanuvchi topilmadi" });
        }
        res.json({ success: true, user });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.me = me;
const updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const result = await (0, auth_service_1.changePassword)(req.user.id, currentPassword, newPassword);
        res.json({ success: true, ...result });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
exports.updatePassword = updatePassword;
