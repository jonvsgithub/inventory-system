import { AppError } from "../utils/AppError";

export interface ProductInput {
  name: string;
  price: number;
  quantity: number;
  min_stock: number;
  category_id: number;
  image_url: string | null;
}

const isMissing = (v: unknown) => v === undefined || v === null || v === "";

export function parseId(raw: string | string[]): number {
  const value = Array.isArray(raw) ? raw[0] : raw; 
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new AppError(400, "Invalid product id");
  return id;
}

export function readProductInput(body: any): ProductInput {
  const errors: Record<string, string> = {};

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) errors.name = "Name is required";
  else if (name.length > 150) errors.name = "Name must be 150 characters or less";

  const price = Number(body.price);
  if (isMissing(body.price) || !Number.isFinite(price) || price < 0)
    errors.price = "Price must be a number, 0 or more";

  const quantity = Number(body.quantity);
  if (isMissing(body.quantity) || !Number.isInteger(quantity) || quantity < 0)
    errors.quantity = "Quantity must be a whole number, 0 or more";

  const min_stock = Number(body.min_stock);
  if (isMissing(body.min_stock) || !Number.isInteger(min_stock) || min_stock < 0)
    errors.min_stock = "Minimum stock must be a whole number, 0 or more";

  const category_id = Number(body.category_id);
  if (isMissing(body.category_id) || !Number.isInteger(category_id) || category_id < 1)
    errors.category_id = "Please choose a category";

  let image_url: string | null = null;
  if (!isMissing(body.image_url)) {
    if (
      typeof body.image_url !== "string" ||
      !/^https?:\/\//.test(body.image_url) ||
      body.image_url.length > 500
    ) {
      errors.image_url = "Image link is not valid";
    } else {
      image_url = body.image_url;
    }
  }

  if (Object.keys(errors).length > 0) throw new AppError(400, "Validation failed", errors);
  return { name, price, quantity, min_stock, category_id, image_url };
}

export function readSaleQuantity(body: any): number {
  const qty = Number(body.quantity);
  if (isMissing(body.quantity) || !Number.isInteger(qty) || qty < 1) {
    throw new AppError(400, "Validation failed", {
      quantity: "Quantity must be a whole number, 1 or more",
    });
  }
  return qty;
}