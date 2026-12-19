import "./db"; // loads .env first
import express from "express";
import cors from "cors";
import { pool } from "./db";
import productsRouter from "./routes/products";
import categoriesRouter from "./routes/categories";
import statsRouter from "./routes/stats";
import uploadsRouter from "./routes/uploads";
import { notFound, errorHandler } from "./middleware/errorHandler";

const app = express();


const allowedOrigins = process.env.CORS_ORIGIN?.split(",").map((o) => o.trim());
app.use(cors({ origin: allowedOrigins ?? true }));
app.use(express.json());

app.get("/api/health", async (_req, res) => {
  try {
    const result = await pool.query("SELECT COUNT(*) FROM products");
    res.json({ status: "ok", products: Number(result.rows[0].count) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "Database connection failed" });
  }
});

app.use("/api/products", productsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/stats", statsRouter);
app.use("/api/uploads", uploadsRouter);

app.use(notFound);
app.use(errorHandler); // must be last

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});