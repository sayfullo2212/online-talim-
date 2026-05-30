import { Request, Response } from "express";
import path from "path";
import fs from "fs";
import {
  getMaterialsByCourse,
  createMaterial,
  deleteMaterial,
} from "./material.service";

const MATERIAL_TYPE_BY_EXT: Record<string, string> = {
  pdf: "document",
  doc: "document",
  docx: "document",
  txt: "document",
  ppt: "document",
  pptx: "document",
  mp4: "video",
  mov: "video",
  webm: "video",
  mkv: "video",
  mp3: "audio",
  wav: "audio",
  m4a: "audio",
  ogg: "audio",
  zip: "document",
  rar: "document",
};

function resolveMaterialType(ext: string, explicitType?: string) {
  const normalized = String(explicitType || "").trim().toLowerCase();
  if (["document", "video", "audio", "task", "test"].includes(normalized)) {
    return normalized;
  }
  return MATERIAL_TYPE_BY_EXT[ext] || ext || "document";
}

export const getByCourseController = async (req: Request, res: Response) => {
  try {
    const courseId = String(req.params.courseId ?? "");
    const materials = await getMaterialsByCourse(courseId);

    res.json(materials);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const uploadMaterialController = async (req: Request, res: Response) => {
  try {
    const file = req.file;
    const title = String(req.body.title ?? "");
    const courseId = String(req.body.courseId ?? "");

    if (!title || !courseId || !file) {
      return res.status(400).json({
        message: "Sarlavha, kurs ID va fayl majburiy",
      });
    }

    const ext = path.extname(file.originalname).replace(".", "").toLowerCase();
    const url = `/uploads/materials/${file.filename}`;
    const description = String(req.body.description ?? "").trim() || undefined;
    const type = resolveMaterialType(ext, String(req.body.type ?? ""));

    const material = await createMaterial(title, type, url, courseId, description);

    res.status(201).json({
      message: "Hujjat muvaffaqiyatli yuklandi",
      material,
    });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteMaterialController = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id ?? "");
    const material = await deleteMaterial(id);

    const filePath = path.join(process.cwd(), material.url.replace(/^\//, ""));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.json({ message: "Hujjat o‘chirildi" });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
