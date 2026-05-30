import { Request, Response } from "express";
import prisma from "../../config/prisma";
import { getCourseById } from "../course/course.service";
import {
  PUBLIC_ENTITIES,
  getPublicWhere,
} from "../../config/publicEntities";

type PrismaDelegate = {
  findMany: (args?: object) => Promise<unknown[]>;
  findUnique: (args: object) => Promise<unknown>;
  count: (args?: object) => Promise<number>;
};

function toSingleString(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return undefined;
}

function getDelegate(entity: string): PrismaDelegate {
  const delegate = (prisma as unknown as Record<string, PrismaDelegate>)[entity];
  if (!delegate) throw new Error("Modul topilmadi");
  return delegate;
}

export const publicStats = async (_req: Request, res: Response) => {
  try {
    const [courses, news, tests, libraryResources] = await Promise.all([
      prisma.course.count({ where: { status: "active" } }),
      prisma.news.count({ where: { status: "published" } }),
      prisma.test.count({ where: { status: "active" } }),
      prisma.libraryResource.count({ where: { status: "active" } }),
    ]);

    res.json({
      success: true,
      courses,
      news,
      tests,
      libraryResources,
      users: 0,
      issues: 0,
      server: "Ishlayapti",
      database: "Ulandi",
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const publicCourses = async (_req: Request, res: Response) => {
  try {
    const courses = await prisma.course.findMany({
      where: { status: "active" },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { enrollments: true } } },
    });

    res.json({
      success: true,
      courses: courses.map(({ _count, ...c }) => ({
        ...c,
        students: _count.enrollments,
      })),
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const publicCourseDetail = async (req: Request, res: Response) => {
  try {
    const course = await getCourseById(String(req.params.id ?? ""));

    if (!course || course.status !== "active") {
      return res.status(404).json({ message: "Kurs topilmadi" });
    }

    res.json({
      success: true,
      course: {
        ...course,
        materials: course.materials,
        tasks: course.tasks,
        tests: course.tests,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const publicList = async (req: Request, res: Response) => {
  try {
    const entity = String(req.params.entity ?? "");

    if (!PUBLIC_ENTITIES.has(entity)) {
      return res.status(403).json({
        message: "Bu ma'lumot ochiq ko'rish uchun mavjud emas",
      });
    }

    const delegate = getDelegate(entity);
    const baseWhere = getPublicWhere(entity);
    const queryWhere: Record<string, unknown> = { ...baseWhere };

    const meta = await import("../../config/entities").then((m) =>
      m.resolveEntity(entity),
    );
    if (meta?.filters) {
      for (const key of meta.filters) {
        const val = toSingleString(req.query[key]);
        if (typeof val === "string" && val) queryWhere[key] = val;
      }
    }

    const orderBy =
      entity === "quickMenuItem" || entity === "siteOverview"
        ? { order: "asc" as const }
        : { createdAt: "desc" as const };

    const items = await delegate.findMany({ where: queryWhere, orderBy });

    res.json({ success: true, items, total: items.length, entity });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const publicReportSummary = async (_req: Request, res: Response) => {
  try {
    const courses = await prisma.course.findMany({
      where: { status: "active" },
      include: { _count: { select: { enrollments: true, materials: true, tests: true } } },
    });

    const certCount = await prisma.certificate.count({
      where: { status: "active" },
    });

    const activities = await prisma.activityLog.findMany({
      take: 15,
      orderBy: { createdAt: "desc" },
      select: { action: true, entityType: true, createdAt: true },
    });

    res.json({
      success: true,
      courses: courses.map((c) => ({
        id: c.id,
        title: c.title,
        students: c._count.enrollments,
        materials: c._count.materials,
        tests: c._count.tests,
        status: c.status,
      })),
      certificates: certCount,
      activities,
      userStats: {
        total: await prisma.user.count(),
        message: "Batafsil foydalanuvchi ma'lumotlari faqat boshqarish panelida",
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const publicGetOne = async (req: Request, res: Response) => {
  try {
    const entity = String(req.params.entity ?? "");
    const id = String(req.params.id ?? "");

    if (!PUBLIC_ENTITIES.has(entity)) {
      return res.status(403).json({ message: "Ruxsat yo‘q" });
    }

    const delegate = getDelegate(entity);
    const item = (await delegate.findUnique({ where: { id } })) as Record<
      string,
      unknown
    > | null;

    if (!item) {
      return res.status(404).json({ message: "Topilmadi" });
    }

    res.json({ success: true, item });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
