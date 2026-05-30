import { Request, Response } from "express";
import {
  registerUser,
  loginUser,
  getUserById,
  changePassword,
} from "./auth.service";
import { AuthRequest } from "../../middlewares/auth.middleware";

export const register = async (req: Request, res: Response) => {
  try {
    const { fullName, email, password, role } = req.body;

    if (role === "ADMIN" && process.env.NODE_ENV === "production") {
      return res.status(403).json({
        message: "ADMIN rolini ochiq ro‘yxatdan o‘tish orqali yaratib bo‘lmaydi",
      });
    }

    const user = await registerUser(fullName, email, password, role);

    res.status(201).json({
      success: true,
      message: "Ro‘yxatdan o‘tish muvaffaqiyatli",
      user,
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password, type = "admin" } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email va parol majburiy",
      });
    }

    const result = await loginUser(
      email,
      password,
      type === "student" || type === "teacher" ? type : "admin",
    );

    res.status(200).json({
      success: true,
      message: "Tizimga muvaffaqiyatli kirildi",
      ...result,
    });
  } catch (error: any) {
    res.status(401).json({ success: false, message: error.message });
  }
};

export const me = async (req: AuthRequest, res: Response) => {
  try {
    const user = await getUserById(req.user!.id);

    if (!user) {
      return res.status(404).json({ message: "Foydalanuvchi topilmadi" });
    }

    res.json({ success: true, user });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePassword = async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const result = await changePassword(
      req.user!.id,
      currentPassword,
      newPassword,
    );
    res.json({ success: true, ...result });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
