export type Status = "in_stock" | "low_stock" | "out_of_stock";

export interface Product {
  id: number;
  name: string;
  price: number;
  quantity: number;
  min_stock: number;
  category_id: number;
  category: string;
  image_url: string | null;
  status: Status;
  sales_total: number;
}

export interface ProductInput {
  name: string;
  price: number;
  quantity: number;
  min_stock: number;
  category_id: number;
  image_url: string | null;
}

export interface Category {
  id: number;
  name: string;
}

export interface StockAlert {
  id: number;
  name: string;
  quantity: number;
  min_stock: number;
  status: Status;
}

export interface Stats {
  total_products: number;
  in_stock: number;
  low_stock: number;
  out_of_stock: number;
  total_units: number;
  stock_value: number;
  units_sold: number;
  revenue: number;
  alerts: StockAlert[];
}

export interface SaleResult {
  sale: { id: number; product_id: number; quantity: number; unit_price: number; sold_at: string };
  product: Product;
  low_stock_alert: boolean;
}