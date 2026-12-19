-- Inventory MS database schema
-- Run this once on an empty PostgreSQL database.

CREATE TABLE IF NOT EXISTS categories (
  id    SERIAL PRIMARY KEY,
  name  VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS products (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(150) NOT NULL,
  price        NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  quantity     INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  min_stock    INTEGER NOT NULL DEFAULT 10 CHECK (min_stock >= 0),
  category_id  INTEGER NOT NULL REFERENCES categories(id),
  image_url    TEXT,
  created_at   TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sales (
  id          SERIAL PRIMARY KEY,
  product_id  INTEGER NOT NULL REFERENCES products(id),
  quantity    INTEGER NOT NULL CHECK (quantity > 0),
  unit_price  NUMERIC(10,2) NOT NULL,
  sold_at     TIMESTAMP DEFAULT NOW()
);

-- Starter categories
INSERT INTO categories (name) VALUES
  ('Running Shoes'),
  ('Tennis Shoes'),
  ('Football Shoes'),
  ('Lifestyle Sneakers')
ON CONFLICT (name) DO NOTHING;