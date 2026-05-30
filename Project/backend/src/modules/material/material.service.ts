import prisma from "../../config/prisma";

export const getMaterialsByCourse = async (courseId: string) => {
  return prisma.material.findMany({
    where: { courseId },
    orderBy: { createdAt: "desc" },
  });
};

export const createMaterial = async (
  title: string,
  type: string,
  url: string,
  courseId: string,
  description?: string,
) => {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    throw new Error("Kurs topilmadi");
  }

  return prisma.material.create({
    data: { title, type, url, courseId, description },
  });
};

export const deleteMaterial = async (id: string) => {
  return prisma.material.delete({ where: { id } });
};
