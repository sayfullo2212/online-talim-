import { Request, Response } from "express";
import prisma from "../../config/prisma";
import {
  ENTITY_REGISTRY,
  ENTITY_KEYS,
  resolveEntity,
} from "../../config/entities";

type PrismaDelegate = {
  findMany: (args?: object) => Promise<unknown[]>;
  findUnique: (args: object) => Promise<unknown>;
  create: (args: object) => Promise<unknown>;
  update: (args: object) => Promise<unknown>;
  delete: (args: object) => Promise<unknown>;
  count: (args?: object) => Promise<number>;
};

function toSingleString(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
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

function getDelegate(entity: string): PrismaDelegate {
  const delegate = (prisma as unknown as Record<string, PrismaDelegate>)[entity];
  if (!delegate) {
    throw new Error(`Modul topilmadi: ${entity}`);
  }
  return delegate;
}

function buildWhere(entity: string, query: Request["query"]) {
  const meta = resolveEntity(entity);
  if (!meta?.filters) return {};

  const where: Record<string, unknown> = {};
  for (const key of meta.filters) {
    const val = toSingleString(query[key]);
    if (typeof val === "string" && val.length > 0) {
      if (key === "active") {
        where[key] = val === "true";
      } else {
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
function sanitizeBody(
  entity: string,
  body: Record<string, unknown>,
  isUpdate = false,
) {
  const meta = resolveEntity(entity);
  if (!meta) return {};

  const out: Record<string, unknown> = {};

  for (const field of meta.fields) {
    let v = body[field.name];

    if (field.type === "boolean") {
      if (v !== undefined) {
        out[field.name] = v === true || v === "true" || v === "on";
      }
      continue;
    }

    if (typeof v === "string") v = v.trim();

    const isEmpty = v === undefined || v === null || v === "";

    if (isEmpty) {
      if (isUpdate && NULLABLE_FIELDS.has(field.name)) {
        out[field.name] = null;
      }
      continue;
    }

    if (field.type === "number") {
      const n = Number(v);
      if (Number.isNaN(n)) continue;
      out[field.name] = n;
      continue;
    }

    if (field.type === "date") {
      const d = new Date(v as string);
      if (!Number.isNaN(d.getTime())) {
        out[field.name] = d.toISOString();
      }
      continue;
    }

    out[field.name] = v;
  }

  return out;
}

function getOrderBy(entity: string) {
  if (entity === "quickMenuItem" || entity === "siteOverview") {
    return { order: "asc" as const };
  }
  if (entity === "testQuestion") {
    return { order: "asc" as const };
  }
  return { createdAt: "desc" as const };
}

export const getMeta = (_req: Request, res: Response) => {
  const modules = ENTITY_KEYS.map((key) => {
    const m = ENTITY_REGISTRY[key];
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

export const listEntities = async (req: Request, res: Response) => {
  try {
    const entity = String(req.params.entity ?? "");
    if (!ENTITY_KEYS.includes(entity)) {
      return res.status(404).json({ message: "Modul topilmadi" });
    }

    const delegate = getDelegate(entity);
    const where = buildWhere(entity, req.query);
    const search = toSingleString(req.query.search);
    const meta = resolveEntity(entity);

    let items = await delegate.findMany({
      where,
      orderBy: getOrderBy(entity),
    });

    if (search && meta?.searchable) {
      const q = search.toLowerCase();
      items = (items as Record<string, unknown>[]).filter((row) =>
        meta.searchable!.some((f) =>
          String(row[f] ?? "")
            .toLowerCase()
            .includes(q),
        ),
      );
    }

    const total = await delegate.count({ where });

    res.json({ success: true, items, total, entity });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getEntity = async (req: Request, res: Response) => {
  try {
    const entity = String(req.params.entity ?? "");
    const id = String(req.params.id ?? "");
    const delegate = getDelegate(entity);
    const item = await delegate.findUnique({ where: { id } });

    if (!item) {
      return res.status(404).json({ message: "Yozuv topilmadi" });
    }

    res.json({ success: true, item });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createEntity = async (req: Request, res: Response) => {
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
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateEntity = async (req: Request, res: Response) => {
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
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteEntity = async (req: Request, res: Response) => {
  try {
    const entity = String(req.params.entity ?? "");
    const id = String(req.params.id ?? "");
    const delegate = getDelegate(entity);
    await delegate.delete({ where: { id } });

    res.json({ success: true, message: "O‘chirildi" });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

/** Boshqarish formasi uchun kurslar ro‘yxati */
export const listCoursesForForm = async (_req: Request, res: Response) => {
  try {
    const courses = await prisma.course.findMany({
      select: { id: true, title: true, status: true },
      orderBy: { title: "asc" },
    });
    res.json({ success: true, courses });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
