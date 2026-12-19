import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import * as controller from "../controllers/statsController";

const router = Router();
router.get("/", asyncHandler(controller.get));
export default router;