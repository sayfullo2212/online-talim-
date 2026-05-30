import { Request, Response } from "express";
import {
  createCourse,
  getAllCourses,
  deleteCourse,
  updateCourse,
  getCourseById,
  getMyCourses,
  getCourseStudents,
  enrollStudent,
} from "./course.service";
import { AuthRequest } from "../../middlewares/auth.middleware";

export const createCourseController = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const role = authReq.user?.role;
    const teacherIdRaw = role === "TEACHER" ? authReq.user?.id : req.body.teacherId;
    const teacherId = teacherIdRaw || undefined;
    const teacher =
      role === "TEACHER"
        ? authReq.user?.fullName
        : req.body.teacher || undefined;

    const course = await createCourse({
      ...req.body,
      price: Number(req.body.price),
      duration: req.body.duration ? Number(req.body.duration) : undefined,
      teacherId,
      teacher,
    });

    res.status(201).json({
      message: "Kurs yaratildi",
      course,
    });
  } catch (error: any) {
    res.status(400).json({
      message: error.message,
    });
  }
};

export const getCoursesController = async (_req: Request, res: Response) => {
  try {
    const courses = await getAllCourses(true);

    res.json({
      courses,
    });
  } catch (error: any) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getCourseDetailController = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id ?? "");
    const course = await getCourseById(id);

    if (!course) {
      return res.status(404).json({ message: "Kurs topilmadi" });
    }

    res.json({ success: true, course });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyCoursesController = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const user = authReq.user!;
    const courses = await getMyCourses(user.id, user.role);

    res.json({
      success: true,
      courses,
      role: user.role,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getCourseStudentsController = async (
  req: Request,
  res: Response,
) => {
  try {
    const authReq = req as AuthRequest;
    const id = String(req.params.id ?? "");
    const course = await getCourseById(id);

    if (!course) {
      return res.status(404).json({ message: "Kurs topilmadi" });
    }

    if (authReq.user?.role === "TEACHER" && course.teacherId !== authReq.user.id) {
      return res.status(403).json({ message: "Faqat o‘z kursingizni ko‘rishingiz mumkin" });
    }

    const students = await getCourseStudents(id);
    res.json({
      success: true,
      course: {
        id: course.id,
        title: course.title,
        studentsCount: course._count.enrollments,
      },
      students,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const enrollCourseController = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const id = String(req.params.id ?? "");
    const enrollment = await enrollStudent(id, authReq.user!.id);
    res.status(201).json({
      success: true,
      message: "Kursga yozildingiz",
      enrollment,
    });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteCourseController = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id ?? "");

    const course = await deleteCourse(id);

    res.json({
      message: "Kurs o‘chirildi",
      course,
    });
  } catch (error: any) {
    res.status(400).json({
      message: error.message,
    });
  }
};

export const updateCourseController = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const id = String(req.params.id ?? "");
    const course = await getCourseById(id);

    if (!course) {
      return res.status(404).json({ message: "Kurs topilmadi" });
    }

    if (authReq.user?.role === "TEACHER" && course.teacherId !== authReq.user.id) {
      return res.status(403).json({ message: "Faqat o‘z kursingizni tahrirlashingiz mumkin" });
    }

    const payload =
      authReq.user?.role === "TEACHER"
        ? {
            ...req.body,
            teacherId: authReq.user.id,
            teacher: authReq.user.fullName,
          }
        : req.body;

    const updatedCourse = await updateCourse(id, payload);

    res.status(200).json({
      message: "Kurs yangilandi",
      course: updatedCourse,
    });
  } catch (error) {
    res.status(400).json({
      message: "Kursni yangilashda xatolik",
    });
  }
};
