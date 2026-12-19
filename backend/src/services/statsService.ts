import { pool } from "../db";

export async function getStats() {
  const summary = await pool.query(`
    SELECT COUNT(*)::int AS total_products,
           COUNT(*) FILTER (WHERE quantity >= min_stock AND quantity > 0)::int AS in_stock,
           COUNT(*) FILTER (WHERE quantity > 0 AND quantity < min_stock)::int AS low_stock,
           COUNT(*) FILTER (WHERE quantity = 0)::int AS out_of_stock,
           COALESCE(SUM(quantity), 0)::int AS total_units,
           COALESCE(SUM(quantity * price), 0)::float AS stock_value
    FROM products
  `);

  const sales = await pool.query(`
    SELECT COALESCE(SUM(quantity), 0)::int AS units_sold,
           COALESCE(SUM(quantity * unit_price), 0)::float AS revenue
    FROM sales
  `);

  const alerts = await pool.query(`
    SELECT id, name, quantity, min_stock,
           CASE WHEN quantity = 0 THEN 'out_of_stock' ELSE 'low_stock' END AS status
    FROM products
    WHERE quantity < min_stock
    ORDER BY quantity ASC, name
  `);

  return { ...summary.rows[0], ...sales.rows[0], alerts: alerts.rows };
}