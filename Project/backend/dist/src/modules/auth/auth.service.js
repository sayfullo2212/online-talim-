"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.changePassword = exports.getUserById = exports.loginUser = exports.registerUser = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = __importDefault(require("../../config/prisma"));
const password_1 = require("../../utils/password");
const JWT_SECRET = process.env.JWT_SECRET || "secret_key";
const ADMIN_TOKEN_EXPIRY = "8h";
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 30;
function ensureJwtSecret() {
    if (process.env.NODE_ENV === "production" &&
        (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
        throw new Error("JWT_SECRET production uchun 32+ belgi bo‘lishi shart");
    }
}
const registerUser = async (fullName, email, password, role = "STUDENT") => {
    const strength = (0, password_1.validatePasswordStrength)(password);
    if (!strength.valid) {
        throw new Error(strength.errors.join(". "));
    }
    const existingUser = await prisma_1.default.user.findUnique({ where: { email } });
    if (existingUser) {
        throw new Error("Bu email allaqachon mavjud");
    }
    const hashedPassword = await (0, password_1.hashPassword)(password);
    return prisma_1.default.user.create({
        data: {
            fullName,
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            role,
            passwordChangedAt: new Date(),
        },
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
exports.registerUser = registerUser;
const loginUser = async (email, password, loginType = "admin") => {
    ensureJwtSecret();
    const normalizedEmail = email.toLowerCase().trim();
    const user = await prisma_1.default.user.findUnique({
        where: { email: normalizedEmail },
    });
    if (!user) {
        await logFailedAttempt(null, normalizedEmail, "Foydalanuvchi topilmadi");
        throw new Error("Email yoki parol noto‘g‘ri");
    }
    if (user.lockedUntil && user.lockedUntil > new Date()) {
        const mins = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
        throw new Error(`Hisob vaqtincha bloklangan. ${mins} daqiqadan keyin urinib ko‘ring`);
    }
    if (user.status === "blocked") {
        throw new Error("Hisobingiz bloklangan. Administrator bilan bog‘laning");
    }
    const requiredRoleMap = {
        admin: "ADMIN",
        teacher: "TEACHER",
        student: "STUDENT",
    };
    const requiredRole = requiredRoleMap[loginType];
    if (user.role !== requiredRole) {
        const roleLabel = loginType === "admin"
            ? "administrator"
            : loginType === "teacher"
                ? "o‘qituvchi"
                : "o‘quvchi";
        throw new Error(`Bu kirish turi uchun faqat ${roleLabel}lar kira oladi`);
    }
    const isPasswordCorrect = await (0, password_1.verifyPassword)(password, user.password);
    if (!isPasswordCorrect) {
        await handleFailedLogin(user.id);
        throw new Error("Email yoki parol noto‘g‘ri");
    }
    if (await (0, password_1.needsRehash)(user.password)) {
        const newHash = await (0, password_1.hashPassword)(password);
        await prisma_1.default.user.update({
            where: { id: user.id },
            data: { password: newHash },
        });
    }
    await prisma_1.default.user.update({
        where: { id: user.id },
        data: {
            failedLoginAttempts: 0,
            lockedUntil: null,
            lastLoginAt: new Date(),
        },
    });
    await prisma_1.default.systemLog.create({
        data: {
            level: "info",
            message: `Muvaffaqiyatli kirish: ${user.email} (${user.role})`,
            source: "auth",
        },
    });
    const token = jsonwebtoken_1.default.sign({
        id: user.id,
        role: user.role,
        email: user.email,
        fullName: user.fullName,
        scope: loginType === "student" ? "portal" : "manage",
    }, JWT_SECRET, { expiresIn: loginType === "student" ? "24h" : ADMIN_TOKEN_EXPIRY });
    return {
        user: {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            status: user.status,
        },
        token,
        expiresIn: loginType === "student" ? "24h" : ADMIN_TOKEN_EXPIRY,
    };
};
exports.loginUser = loginUser;
async function handleFailedLogin(userId) {
    const user = await prisma_1.default.user.update({
        where: { id: userId },
        data: { failedLoginAttempts: { increment: 1 } },
    });
    if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        const lockedUntil = new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000);
        await prisma_1.default.user.update({
            where: { id: userId },
            data: { lockedUntil },
        });
        await prisma_1.default.systemLog.create({
            data: {
                level: "warn",
                message: `Hisob bloklandi: ${user.email}`,
                source: "auth",
            },
        });
    }
}
async function logFailedAttempt(userId, email, reason) {
    await prisma_1.default.systemLog.create({
        data: {
            level: "warn",
            message: `Muvaffaqiyatsiz kirish: ${email} — ${reason}`,
            source: "auth",
        },
    });
    if (userId)
        await handleFailedLogin(userId);
}
const getUserById = async (id) => {
    return prisma_1.default.user.findUnique({
        where: { id },
        select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            status: true,
            lastLoginAt: true,
            createdAt: true,
        },
    });
};
exports.getUserById = getUserById;
const changePassword = async (userId, currentPassword, newPassword) => {
    const strength = (0, password_1.validatePasswordStrength)(newPassword);
    if (!strength.valid) {
        throw new Error(strength.errors.join(". "));
    }
    const user = await prisma_1.default.user.findUnique({ where: { id: userId } });
    if (!user)
        throw new Error("Foydalanuvchi topilmadi");
    const ok = await (0, password_1.verifyPassword)(currentPassword, user.password);
    if (!ok)
        throw new Error("Joriy parol noto‘g‘ri");
    await prisma_1.default.user.update({
        where: { id: userId },
        data: {
            password: await (0, password_1.hashPassword)(newPassword),
            passwordChangedAt: new Date(),
        },
    });
    return { message: "Parol muvaffaqiyatli yangilandi" };
};
exports.changePassword = changePassword;
