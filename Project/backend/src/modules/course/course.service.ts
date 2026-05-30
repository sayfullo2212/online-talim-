import prisma from "../../config/prisma";

export const createCourse = async (data: {
  title: string;
  description: string;
  price: number;
  imageUrl?: string;
  category?: string;
  teacher?: string;
  teacherId?: string | null;
  status?: string;
  startDate?: string;
  endDate?: string;
  duration?: number;
  level?: string;
}) => {
  return prisma.course.create({ data });
};

export const getAllCourses = async (publicOnly = false) => {
  const courses = await prisma.course.findMany({
    where: publicOnly ? { status: "active" } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { enrollments: true } },
    },
  });

  return courses.map(({ _count, ...course }) => ({
    ...course,
    students: _count.enrollments,
  }));
};

export const getCourseById = async (id: string) => {
  return prisma.course.findUnique({
    where: { id },
    include: {
      _count: { select: { enrollments: true, materials: true, tests: true } },
      materials: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          type: true,
          url: true,
          duration: true,
          description: true,
          createdAt: true,
        },
      },
      tasks: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          description: true,
          dueDate: true,
          maxScore: true,
          status: true,
        },
      },
      tests: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          type: true,
          duration: true,
          passingScore: true,
          status: true,
        },
      },
    },
  });
};

export const getMyCourses = async (userId: string, role: string) => {
  if (role === "ADMIN") {
    return getAllCourses(false);
  }

  if (role === "TEACHER") {
    const courses = await prisma.course.findMany({
      where: { teacherId: userId },
      include: {
        _count: { select: { enrollments: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return courses.map(({ _count, ...course }) => ({
      ...course,
      students: _count.enrollments,
    }));
  }

  const enrollments = await prisma.enrollment.findMany({
    where: { userId },
    include: {
      course: {
        include: {
          _count: { select: { enrollments: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return enrollments.map(({ course }) => {
    const { _count, ...rest } = course;
    return {
      ...rest,
      students: _count.enrollments,
    };
  });
};

export const getCourseStudents = async (courseId: string) => {
  const enrollments = await prisma.enrollment.findMany({
    where: { courseId },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          lastLoginAt: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return enrollments.map((item) => ({
    id: item.id,
    enrolledAt: item.createdAt,
    user: item.user,
  }));
};

export const enrollStudent = async (courseId: string, userId: string) => {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course || course.status !== "active") {
    throw new Error("Kurs topilmadi yoki faol emas");
  }

  const existing = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  if (existing) {
    return existing;
  }

  return prisma.enrollment.create({
    data: { userId, courseId },
  });
};

export const deleteCourse = async (id: string) => {
  const course = await prisma.course.delete({
    where: { id },
  });

  return course;
};
export const updateCourse = async (
  id: string,
  data: {
    title?: string;
    description?: string;
    price?: number;
    imageUrl?: string;
    category?: string;
    teacher?: string;
    teacherId?: string | null;
    status?: string;
    startDate?: string;
    endDate?: string;
    duration?: number;
    level?: string;
  }
) => {
  const course = await prisma.course.update({
    where: { id },
    data,
  });

  return course;
};
