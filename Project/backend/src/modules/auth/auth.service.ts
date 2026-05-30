import jwt from "jsonwebtoken";
import prisma from "../../config/prisma";
import {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  needsRehash,
} from "../../utils/password";

const JWT_SECRET = process.env.JWT_SECRET || "secret_key";
const ADMIN_TOKEN_EXPIRY = "8h";
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 30;

function ensureJwtSecret() {
  if (
    process.env.NODE_ENV === "production" &&
    (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
  ) {
    throw new Error("JWT_SECRET production uchun 32+ belgi bo‘lishi shart");
  }
}

export const registerUser = async (
  fullName: string,
  email: string,
  password: string,
  role: "STUDENT" | "ADMIN" | "TEACHER" = "STUDENT",
) => {
  const strength = validatePasswordStrength(password);
  if (!strength.valid) {
    throw new Error(strength.errors.join(". "));
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new Error("Bu email allaqachon mavjud");
  }

  const hashedPassword = await hashPassword(password);

  return prisma.user.create({
    data: {
      fullName,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role,
      passwordChangedAt: new Date(),
    },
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

export const loginUser = async (
  email: string,
  password: string,
  loginType: "admin" | "teacher" | "student" = "admin",
) => {
  ensureJwtSecret();

  const normalizedEmail = email.toLowerCase().trim();
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    await logFailedAttempt(null, normalizedEmail, "Foydalanuvchi topilmadi");
    throw new Error("Email yoki parol noto‘g‘ri");
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    const mins = Math.ceil(
      (user.lockedUntil.getTime() - Date.now()) / 60000,
    );
    throw new Error(
      `Hisob vaqtincha bloklangan. ${mins} daqiqadan keyin urinib ko‘ring`,
    );
  }

  if (user.status === "blocked") {
    throw new Error("Hisobingiz bloklangan. Administrator bilan bog‘laning");
  }

  const requiredRoleMap = {
    admin: "ADMIN",
    teacher: "TEACHER",
    student: "STUDENT",
  } as const;
  const requiredRole = requiredRoleMap[loginType];
  if (user.role !== requiredRole) {
    const roleLabel =
      loginType === "admin"
        ? "administrator"
        : loginType === "teacher"
          ? "o‘qituvchi"
          : "o‘quvchi";
    throw new Error(`Bu kirish turi uchun faqat ${roleLabel}lar kira oladi`);
  }

  const isPasswordCorrect = await verifyPassword(password, user.password);

  if (!isPasswordCorrect) {
    await handleFailedLogin(user.id);
    throw new Error("Email yoki parol noto‘g‘ri");
  }

  if (await needsRehash(user.password)) {
    const newHash = await hashPassword(password);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: newHash },
    });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
    },
  });

  await prisma.systemLog.create({
    data: {
      level: "info",
      message: `Muvaffaqiyatli kirish: ${user.email} (${user.role})`,
      source: "auth",
    },
  });

  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
      email: user.email,
      fullName: user.fullName,
      scope: loginType === "student" ? "portal" : "manage",
    },
    JWT_SECRET,
    { expiresIn: loginType === "student" ? "24h" : ADMIN_TOKEN_EXPIRY },
  );

  return {
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status,
    },
    token,
    expiresIn: loginType === "student" ? "24h" : ADMIN_TOKEN_EXPIRY,
  };
};

async function handleFailedLogin(userId: string) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { failedLoginAttempts: { increment: 1 } },
  });

  if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
    const lockedUntil = new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000);
    await prisma.user.update({
      where: { id: userId },
      data: { lockedUntil },
    });
    await prisma.systemLog.create({
      data: {
        level: "warn",
        message: `Hisob bloklandi: ${user.email}`,
        source: "auth",
      },
    });
  }
}

async function logFailedAttempt(
  userId: string | null,
  email: string,
  reason: string,
) {
  await prisma.systemLog.create({
    data: {
      level: "warn",
      message: `Muvaffaqiyatsiz kirish: ${email} — ${reason}`,
      source: "auth",
    },
  });
  if (userId) await handleFailedLogin(userId);
}

export const getUserById = async (id: string) => {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      status: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });
};

export const changePassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string,
) => {
  const strength = validatePasswordStrength(newPassword);
  if (!strength.valid) {
    throw new Error(strength.errors.join(". "));
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("Foydalanuvchi topilmadi");

  const ok = await verifyPassword(currentPassword, user.password);
  if (!ok) throw new Error("Joriy parol noto‘g‘ri");

  await prisma.user.update({
    where: { id: userId },
    data: {
      password: await hashPassword(newPassword),
      passwordChangedAt: new Date(),
    },
  });

  return { message: "Parol muvaffaqiyatli yangilandi" };
};
