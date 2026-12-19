import dotenv from "dotenv";
import path from "path";
import { Pool } from "pg";

// Always load backend/.env, no matter which folder the command runs from
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const config = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL } // used later by the hosted database
  : {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    };

export const pool = new Pool(config);