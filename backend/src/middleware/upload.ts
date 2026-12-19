import multer from "multer";
import { AppError } from "../utils/AppError";

export const upload = multer({
  storage: multer.memoryStorage(), // keep the file in memory, we don't save it on disk
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new AppError(400, "Only JPG, PNG or WebP images are allowed"));
  },
});