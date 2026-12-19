import type { Status } from "../types";

export const money = (n: number) => `$${n.toLocaleString()}`;

export const STATUS_LABEL: Record<Status, string> = {
  in_stock: "In Stock",
  low_stock: "Low Stock",
  out_of_stock: "Out of Stock",
};