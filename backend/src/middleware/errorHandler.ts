import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { AppError } from "../utils/AppError";

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ message: "Route not found" });
}

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ message: err.message, errors: err.errors });
  }
   if (err instanceof multer.MulterError) {
    const messages: Record<string, string> = {
      LIMIT_FILE_SIZE: "Image is too big (max 2 MB)",
      LIMIT_UNEXPECTED_FILE: 'Wrong field name. The file key must be exactly "image"',
    };
    return res.status(400).json({ message: messages[err.code] ?? `Upload failed (${err.code})` });
  }
  if (err.code === "23503") {
    return res.status(409).json({
      message: "This record is linked to other data (unknown category, or the product has sales history).",
    });
  }
  if (err.code === "23514") {
    return res.status(400).json({ message: "A value breaks a database rule (e.g. negative stock)." });
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
}