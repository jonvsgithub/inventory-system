import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import * as controller from "../controllers/categoryController";

const router = Router();
router.get("/", asyncHandler(controller.list));
export default router;