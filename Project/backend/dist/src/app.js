"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const course_routes_1 = __importDefault(require("./modules/course/course.routes"));
const auth_routes_1 = __importDefault(require("./modules/auth/auth.routes"));
const stats_routes_1 = __importDefault(require("./modules/stats/stats.routes"));
const user_routes_1 = __importDefault(require("./modules/user/user.routes"));
const material_routes_1 = __importDefault(require("./modules/material/material.routes"));
const cms_routes_1 = __importDefault(require("./modules/cms/cms.routes"));
const public_routes_1 = __importDefault(require("./modules/public/public.routes"));
const auth_middleware_1 = require("./middlewares/auth.middleware");
const error_middleware_1 = require("./middlewares/error.middleware");
const rateLimit_middleware_1 = require("./middlewares/rateLimit.middleware");
dotenv_1.default.config();
const app = (0, express_1.default)();
const FRONTEND_ORIGIN = process.env.FRONTEND_URL || "http://localhost:5000";
app.use((0, cors_1.default)({
    origin: [FRONTEND_ORIGIN, "http://127.0.0.1:5000", "http://localhost:5500"],
    credentials: true,
}));
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
}));
app.use((0, morgan_1.default)("dev"));
app.use(express_1.default.json({ limit: "2mb" }));
app.use(express_1.default.urlencoded({ extended: true }));
app.use("/uploads", express_1.default.static(path_1.default.join(process.cwd(), "uploads")));
const adminPathCandidates = [
    path_1.default.resolve(process.cwd(), "frontend", "admin"),
    path_1.default.resolve(process.cwd(), "..", "frontend", "admin"),
    path_1.default.resolve(__dirname, "../../frontend/admin"),
];
const adminPath = adminPathCandidates.find((candidate) => fs_1.default.existsSync(candidate)) ??
    adminPathCandidates[0];
app.use("/admin", express_1.default.static(adminPath));
const frontendRootCandidates = [
    path_1.default.resolve(process.cwd(), "frontend"),
    path_1.default.resolve(process.cwd(), "..", "frontend"),
    path_1.default.resolve(__dirname, "../../frontend"),
];
const frontendRoot = frontendRootCandidates.find((candidate) => fs_1.default.existsSync(candidate)) ??
    frontendRootCandidates[0];
app.use("/frontend", express_1.default.static(frontendRoot));
/** Asosiy sahifa — ochiq ko'rish paneli (sayt) */
app.get("/", (_req, res) => {
    res.redirect("/admin/index.html");
});
/** Eski login — boshqarish loginiga yo'naltirish */
app.get("/admin/login.html", (_req, res) => {
    res.redirect("/admin/manage/login.html");
});
app.use("/api", rateLimit_middleware_1.apiRateLimiter);
/** Ochiq API — autentifikatsiyasiz (faqat READ) */
app.use("/api/public", public_routes_1.default);
/** Himoyalangan API */
app.use("/api/auth", auth_routes_1.default);
app.use("/api/stats", stats_routes_1.default);
app.use("/api/cms", cms_routes_1.default);
app.use("/api/users", user_routes_1.default);
app.use("/api/courses", course_routes_1.default);
app.use("/api/materials", material_routes_1.default);
app.get("/api/health", (_req, res) => {
    res.json({
        success: true,
        message: "Online ta'lim platformasi backend ishlayapti",
        version: "2.0.0",
        timestamp: new Date().toISOString(),
    });
});
app.get("/api/profile", auth_middleware_1.manageAuthMiddleware, (req, res) => {
    res.json({ success: true, user: req.user });
});
app.use((_req, res) => {
    res.status(404).json({ success: false, message: "Marshrut topilmadi" });
});
app.use(error_middleware_1.errorMiddleware);
exports.default = app;
