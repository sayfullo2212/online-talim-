import { Request, Response } from "express";
import prisma from "../../config/prisma";

export const getStats = async (_req: Request, res: Response) => {
  try {
    const [
      users,
      courses,
      tests,
      enrollments,
      news,
      materials,
      certificates,
      notifications,
      forumTopics,
      libraryResources,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.course.count(),
      prisma.test.count(),
      prisma.enrollment.count(),
      prisma.news.count(),
      prisma.material.count(),
      prisma.certificate.count(),
      prisma.notification.count(),
      prisma.forumTopic.count(),
      prisma.libraryResource.count(),
    ]);

    res.json({
      users,
      courses,
      tests,
      enrollments,
      news,
      materials,
      certificates,
      notifications,
      forumTopics,
      libraryResources,
      issues: 0,
      server: "Ishlayapti",
      database: "Ulandi",
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getReportStats = async (_req: Request, res: Response) => {
  try {
    const courses = await prisma.course.findMany({
      include: { _count: { select: { enrollments: true, materials: true, tests: true } } },
    });

    const certCount = await prisma.certificate.count();
    const activities = await prisma.activityLog.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { fullName: true } } },
    });

    res.json({
      courses: courses.map((c) => ({
        id: c.id,
        title: c.title,
        teacher: c.teacher,
        category: c.category,
        createdAt: c.createdAt,
        students: c._count.enrollments,
        materials: c._count.materials,
        tests: c._count.tests,
        status: c.status,
      })),
      certificates: certCount,
      activities,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
