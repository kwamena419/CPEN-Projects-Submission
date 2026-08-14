import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgresql://postgres:postgres@localhost:5432/cpen_dept_db",
});

// Every connection resolves unqualified names (tables, get_outstanding_fees())
// against the dept schema, since that's where Project 1's objects live.
pool.on("connect", (client) => {
  client.query("SET search_path TO dept, public");
});

export async function query(text: string, params?: any[]) {
  return pool.query(text, params);
}
