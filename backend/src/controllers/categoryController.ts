import { Request, Response } from "express";
import { listCategories } from "../services/categoryService";

export async function list(_req: Request, res: Response) {
  res.json(await listCategories());
}