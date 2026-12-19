import { Request, Response } from "express";
import * as productService from "../services/productService";
import { parseId, readProductInput, readSaleQuantity } from "../validators/productValidator";

export async function list(req: Request, res: Response) {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  res.json(await productService.listProducts(search));
}

export async function getOne(req: Request, res: Response) {
  res.json(await productService.getProduct(parseId(req.params.id)));
}

export async function create(req: Request, res: Response) {
  const data = readProductInput(req.body);
  res.status(201).json(await productService.createProduct(data));
}

export async function update(req: Request, res: Response) {
  const id = parseId(req.params.id);
  const data = readProductInput(req.body);
  res.json(await productService.updateProduct(id, data));
}

export async function remove(req: Request, res: Response) {
  await productService.deleteProduct(parseId(req.params.id));
  res.json({ message: "Product deleted" });
}

export async function sell(req: Request, res: Response) {
  const id = parseId(req.params.id);
  const qty = readSaleQuantity(req.body);
  res.status(201).json(await productService.sellProduct(id, qty));
}