import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import { upload } from "../middleware/upload";
import * as controller from "../controllers/uploadController";

const router = Router();
router.post("/", upload.single("image"), asyncHandler(controller.uploadProductImage));
export default router;