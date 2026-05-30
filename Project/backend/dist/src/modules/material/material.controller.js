"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteMaterialController = exports.uploadMaterialController = exports.getByCourseController = void 0;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const material_service_1 = require("./material.service");
const MATERIAL_TYPE_BY_EXT = {
    pdf: "document",
    doc: "document",
    docx: "document",
    txt: "document",
    ppt: "document",
    pptx: "document",
    mp4: "video",
    mov: "video",
    webm: "video",
    mkv: "video",
    mp3: "audio",
    wav: "audio",
    m4a: "audio",
    ogg: "audio",
    zip: "document",
    rar: "document",
};
function resolveMaterialType(ext, explicitType) {
    const normalized = String(explicitType || "").trim().toLowerCase();
    if (["document", "video", "audio", "task", "test"].includes(normalized)) {
        return normalized;
    }
    return MATERIAL_TYPE_BY_EXT[ext] || ext || "document";
}
const getByCourseController = async (req, res) => {
    try {
        const courseId = String(req.params.courseId ?? "");
        const materials = await (0, material_service_1.getMaterialsByCourse)(courseId);
        res.json(materials);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getByCourseController = getByCourseController;
const uploadMaterialController = async (req, res) => {
    try {
        const file = req.file;
        const title = String(req.body.title ?? "");
        const courseId = String(req.body.courseId ?? "");
        if (!title || !courseId || !file) {
            return res.status(400).json({
                message: "Sarlavha, kurs ID va fayl majburiy",
            });
        }
        const ext = path_1.default.extname(file.originalname).replace(".", "").toLowerCase();
        const url = `/uploads/materials/${file.filename}`;
        const description = String(req.body.description ?? "").trim() || undefined;
        const type = resolveMaterialType(ext, String(req.body.type ?? ""));
        const material = await (0, material_service_1.createMaterial)(title, type, url, courseId, description);
        res.status(201).json({
            message: "Hujjat muvaffaqiyatli yuklandi",
            material,
        });
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
};
exports.uploadMaterialController = uploadMaterialController;
const deleteMaterialController = async (req, res) => {
    try {
        const id = String(req.params.id ?? "");
        const material = await (0, material_service_1.deleteMaterial)(id);
        const filePath = path_1.default.join(process.cwd(), material.url.replace(/^\//, ""));
        if (fs_1.default.existsSync(filePath)) {
            fs_1.default.unlinkSync(filePath);
        }
        res.json({ message: "Hujjat o‘chirildi" });
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
};
exports.deleteMaterialController = deleteMaterialController;
