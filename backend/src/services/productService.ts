import { pool } from "../db";
import { AppError } from "../utils/AppError";
import { ProductInput } from "../validators/productValidator";

const SELECT_PRODUCTS = `
  SELECT p.id, p.name, p.price::float AS price, p.quantity, p.min_stock,
         p.category_id, c.name AS category, p.image_url,
         CASE WHEN p.quantity = 0 THEN 'out_of_stock'
              WHEN p.quantity < p.min_stock THEN 'low_stock'
              ELSE 'in_stock' END AS status,
         (SELECT COALESCE(SUM(s.quantity * s.unit_price), 0)::float
            FROM sales s WHERE s.product_id = p.id) AS sales_total
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

export async function listProducts(search: string) {
  const result = await pool.query(`${SELECT_PRODUCTS} WHERE p.name ILIKE $1 ORDER BY p.id`, [
    `%${search}%`,
  ]);
  return result.rows;
}

export async function getProduct(id: number) {
  const result = await pool.query(`${SELECT_PRODUCTS} WHERE p.id = $1`, [id]);
  if (result.rowCount === 0) throw new AppError(404, "Product not found");
  return result.rows[0];
}

export async function createProduct(data: ProductInput) {
  const inserted = await pool.query(
    `INSERT INTO products (name, price, quantity, min_stock, category_id, image_url)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [data.name, data.price, data.quantity, data.min_stock, data.category_id, data.image_url]
  );
  return getProduct(inserted.rows[0].id);
}

export async function updateProduct(id: number, data: ProductInput) {
  const updated = await pool.query(
    `UPDATE products
     SET name = $1, price = $2, quantity = $3, min_stock = $4, category_id = $5, image_url = $6
     WHERE id = $7 RETURNING id`,
    [data.name, data.price, data.quantity, data.min_stock, data.category_id, data.image_url, id]
  );
  if (updated.rowCount === 0) throw new AppError(404, "Product not found");
  return getProduct(id);
}

export async function deleteProduct(id: number) {
  const result = await pool.query("DELETE FROM products WHERE id = $1 RETURNING id", [id]);
  if (result.rowCount === 0) throw new AppError(404, "Product not found");
}

export async function sellProduct(id: number, qty: number) {
  const client = await pool.connect(); // one connection for the whole transaction
  try {
    await client.query("BEGIN");

    // Lock the row so nobody else can change it until we finish
    const locked = await client.query(
      "SELECT price, quantity FROM products WHERE id = $1 FOR UPDATE",
      [id]
    );
    if (locked.rowCount === 0) throw new AppError(404, "Product not found");

    const product = locked.rows[0];
    if (product.quantity < qty) {
      throw new AppError(409, `Not enough stock. Only ${product.quantity} available.`);
    }

    await client.query("UPDATE products SET quantity = quantity - $1 WHERE id = $2", [qty, id]);

    const sale = await client.query(
      `INSERT INTO sales (product_id, quantity, unit_price)
       VALUES ($1, $2, $3)
       RETURNING id, product_id, quantity, unit_price::float AS unit_price, sold_at`,
      [id, qty, product.price]
    );

    await client.query("COMMIT");

    const updated = await getProduct(id);
    return { sale: sale.rows[0], product: updated, low_stock_alert: updated.status !== "in_stock" };
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}