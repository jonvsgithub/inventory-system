import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import * as controller from "../controllers/productController";

const router = Router();

router.get("/", asyncHandler(controller.list));
router.get("/:id", asyncHandler(controller.getOne));
router.post("/", asyncHandler(controller.create));
router.put("/:id", asyncHandler(controller.update));
router.delete("/:id", asyncHandler(controller.remove));
router.post("/:id/sell", asyncHandler(controller.sell));

export default router;