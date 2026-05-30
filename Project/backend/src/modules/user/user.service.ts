import prisma from "../../config/prisma";

export const getAllUsers = async (role?: string) => {
  const where =
    role && role !== "all"
      ? { role: role.toUpperCase() as "STUDENT" | "TEACHER" | "ADMIN" }
      : {};

  return prisma.user.findMany({
    where,
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
};

export const updateUser = async (
  id: string,
  data: { role?: string; status?: string; fullName?: string },
) => {
  const updateData: Record<string, unknown> = {};

  if (data.fullName) updateData.fullName = data.fullName;
  if (data.status) updateData.status = data.status;
  if (data.role) {
    updateData.role = data.role.toUpperCase();
  }

  return prisma.user.update({
    where: { id },
    data: updateData,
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

export const deleteUser = async (id: string) => {
  return prisma.user.delete({
    where: { id },
    select: { id: true, email: true },
  });
};
