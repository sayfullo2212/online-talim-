"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.manageAuthMiddleware = exports.authMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Token topilmadi",
            });
        }
        const token = authHeader.split(" ")[1];
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "secret_key");
        req.user = decoded;
        next();
    }
    catch {
        return res.status(401).json({
            success: false,
            message: "Token noto‘g‘ri yoki muddati tugagan",
        });
    }
};
exports.authMiddleware = authMiddleware;
/** Boshqarish paneli — faqat ADMIN / TEACHER */
const manageAuthMiddleware = (req, res, next) => {
    (0, exports.authMiddleware)(req, res, () => {
        const role = req.user?.role;
        const allowed = role === "ADMIN" || role === "TEACHER";
        if (!allowed) {
            return res.status(403).json({
                success: false,
                message: "Boshqarish paneliga ruxsat yo‘q",
            });
        }
        next();
    });
};
exports.manageAuthMiddleware = manageAuthMiddleware;
