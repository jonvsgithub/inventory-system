import { Request, Response } from "express";
import { uploadImage } from "../services/imageService";
import { AppError } from "../utils/AppError";

export async function uploadProductImage(req: Request, res: Response) {
  if (!req.file) throw new AppError(400, "Please choose an image file");
  const url = await uploadImage(req.file.buffer);
  res.status(201).json({ url });
}