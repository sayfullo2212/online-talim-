import { Request, Response } from "express";
import { getAllUsers, updateUser, deleteUser } from "./user.service";

export const listUsersController = async (req: Request, res: Response) => {
  try {
    const role = typeof req.query.role === "string" ? req.query.role : undefined;
    const users = await getAllUsers(role);

    res.json({
      success: true,
      users,
      stats: {
        total: users.length,
        active: users.filter((u) => u.status === "active").length,
        blocked: users.filter((u) => u.status === "blocked").length,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateUserController = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id ?? "");
    const user = await updateUser(id, req.body);

    res.json({
      success: true,
      message: "Foydalanuvchi yangilandi",
      user,
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteUserController = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id ?? "");
    await deleteUser(id);

    res.json({
      success: true,
      message: "Foydalanuvchi o‘chirildi",
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
