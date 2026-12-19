import { Request, Response } from "express";
import { getStats } from "../services/statsService";

export async function get(_req: Request, res: Response) {
  res.json(await getStats());
}