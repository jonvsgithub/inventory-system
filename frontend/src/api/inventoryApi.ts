import { request, upload } from "./client";
import type { Category, Product, ProductInput, SaleResult, Stats } from "../types";

export const getProducts = (search = "") =>
  request<Product[]>(`/products?search=${encodeURIComponent(search)}`);

export const getStats = () => request<Stats>("/stats");

export const getCategories = () => request<Category[]>("/categories");

export const createProduct = (data: ProductInput) =>
  request<Product>("/products", { method: "POST", body: JSON.stringify(data) });

export const updateProduct = (id: number, data: ProductInput) =>
  request<Product>(`/products/${id}`, { method: "PUT", body: JSON.stringify(data) });

export const deleteProduct = (id: number) =>
  request<{ message: string }>(`/products/${id}`, { method: "DELETE" });

export const sellProduct = (id: number, quantity: number) =>
  request<SaleResult>(`/products/${id}/sell`, {
    method: "POST",
    body: JSON.stringify({ quantity }),
  });

export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("image", file); // the key must be "image", same as the backend
  const result = await upload<{ url: string }>("/uploads", form);
  return result.url;
}