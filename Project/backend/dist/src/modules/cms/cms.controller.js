"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listCoursesForForm = exports.deleteEntity = exports.updateEntity = exports.createEntity = exports.getEntity = exports.listEntities = exports.getMeta = void 0;
const prisma_1 = __importDefault(require("../../config/prisma"));
const entities_1 = require("../../config/entities");
function toSingleString(value) {
    if (typeof value === "string")
        return value;
    if (Array.isArray(value) && typeof value[0] === "string")
        return value[0];
    return undefined;
}
/** Ixtiyoriy FK / nullable maydonlar — bo‘sh bo‘lsa null */
const NULLABLE_FIELDS = new Set([
    "courseId",
    "subjectId",
    "userId",
    "testId",
    "topicId",
    "roomId",
    "authorId",
    "imageUrl",
    "url",
    "description",
    "summary",
    "pdfUrl",
    "linkedInUrl",
    "icon",
    "category",
    "teacher",
    "startDate",
    "endDate",
    "level",
    "targetRole",
    "source",
    "entityType",
    "entityId",
    "details",
    "publishedAt",
    "dueDate",
    "duration",
    "size",
]);
function getDelegate(entity) {
    const delegate = prisma_1.default[entity];
    if (!delegate) {
        throw new Error(`Modul topilmadi: ${entity}`);
    }
    return delegate;
}
function buildWhere(entity, query) {
    const meta = (0, entities_1.resolveEntity)(entity);
    if (!meta?.filters)
        return {};
    const where = {};
    for (const key of meta.filters) {
        const val = toSingleString(query[key]);
        if (typeof val === "string" && val.length > 0) {
            if (key === "active") {
                where[key] = val === "true";
            }
            else {
                where[key] = val;
            }
        }
    }
    return where;
}
/**
 * Faqat ruxsat etilgan maydonlar, to‘g‘ri tiplar.
 * Bo‘sh ixtiyoriy maydonlar → null (Prisma xatosini oldini oladi).
 */
function sanitizeBody(entity, body, isUpdate = false) {
    const meta = (0, entities_1.resolveEntity)(entity);
    if (!meta)
        return {};
    const out = {};
    for (const field of meta.fields) {
        let v = body[field.name];
        if (field.type === "boolean") {
            if (v !== undefined) {
                out[field.name] = v === true || v === "true" || v === "on";
            }
            continue;
        }
        if (typeof v === "string")
            v = v.trim();
        const isEmpty = v === undefined || v === null || v === "";
        if (isEmpty) {
            if (isUpdate && NULLABLE_FIELDS.has(field.name)) {
                out[field.name] = null;
            }
            continue;
        }
        if (field.type === "number") {
            const n = Number(v);
            if (Number.isNaN(n))
                continue;
            out[field.name] = n;
            continue;
        }
        if (field.type === "date") {
            const d = new Date(v);
            if (!Number.isNaN(d.getTime())) {
                out[field.name] = d.toISOString();
            }
            continue;
        }
        out[field.name] = v;
    }
    return out;
}
function getOrderBy(entity) {
    if (entity === "quickMenuItem" || entity === "siteOverview") {
        return { order: "asc" };
    }
    if (entity === "testQuestion") {
        return { order: "asc" };
    }
    return { createdAt: "desc" };
}
const getMeta = (_req, res) => {
    const modules = entities_1.ENTITY_KEYS.map((key) => {
        const m = entities_1.ENTITY_REGISTRY[key];
        return {
            key,
            labelUz: m.labelUz,
            viewPage: m.viewPage,
            group: m.group,
            listFields: m.listFields,
            fields: m.fields,
            filters: m.filters || [],
        };
    });
    const groups = [...new Set(modules.map((m) => m.group))];
    res.json({ success: true, modules, groups });
};
exports.getMeta = getMeta;
const listEntities = async (req, res) => {
    try {
        const entity = String(req.params.entity ?? "");
        if (!entities_1.ENTITY_KEYS.includes(entity)) {
            return res.status(404).json({ message: "Modul topilmadi" });
        }
        const delegate = getDelegate(entity);
        const where = buildWhere(entity, req.query);
        const search = toSingleString(req.query.search);
        const meta = (0, entities_1.resolveEntity)(entity);
        let items = await delegate.findMany({
            where,
            orderBy: getOrderBy(entity),
        });
        if (search && meta?.searchable) {
            const q = search.toLowerCase();
            items = items.filter((row) => meta.searchable.some((f) => String(row[f] ?? "")
                .toLowerCase()
                .includes(q)));
        }
        const total = await delegate.count({ where });
        res.json({ success: true, items, total, entity });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.listEntities = listEntities;
const getEntity = async (req, res) => {
    try {
        const entity = String(req.params.entity ?? "");
        const id = String(req.params.id ?? "");
        const delegate = getDelegate(entity);
        const item = await delegate.findUnique({ where: { id } });
        if (!item) {
            return res.status(404).json({ message: "Yozuv topilmadi" });
        }
        res.json({ success: true, item });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.getEntity = getEntity;
const createEntity = async (req, res) => {
    try {
        const entity = String(req.params.entity ?? "");
        const delegate = getDelegate(entity);
        const data = sanitizeBody(entity, req.body, false);
        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                message: "Saqlash uchun kamida bitta maydon to‘ldirilishi kerak",
            });
        }
        const item = await delegate.create({ data });
        res.status(201).json({
            success: true,
            message: "Muvaffaqiyatli yaratildi",
            item,
        });
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
};
exports.createEntity = createEntity;
const updateEntity = async (req, res) => {
    try {
        const entity = String(req.params.entity ?? "");
        const id = String(req.params.id ?? "");
        const delegate = getDelegate(entity);
        const data = sanitizeBody(entity, req.body, true);
        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                message: "Yangilash uchun kamida bitta maydon kerak",
            });
        }
        const item = await delegate.update({ where: { id }, data });
        res.json({
            success: true,
            message: "Muvaffaqiyatli yangilandi",
            item,
        });
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
};
exports.updateEntity = updateEntity;
const deleteEntity = async (req, res) => {
    try {
        const entity = String(req.params.entity ?? "");
        const id = String(req.params.id ?? "");
        const delegate = getDelegate(entity);
        await delegate.delete({ where: { id } });
        res.json({ success: true, message: "O‘chirildi" });
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
};
exports.deleteEntity = deleteEntity;
/** Boshqarish formasi uchun kurslar ro‘yxati */
const listCoursesForForm = async (_req, res) => {
    try {
        const courses = await prisma_1.default.course.findMany({
            select: { id: true, title: true, status: true },
            orderBy: { title: "asc" },
        });
        res.json({ success: true, courses });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.listCoursesForForm = listCoursesForForm;
