import { Pool } from "pg";

// Reuse a single pool across hot reloads in dev
const globalForPg = globalThis;

export const pool =
  globalForPg.pgPool ||
  new Pool({
    connectionString:
      process.env.DATABASE_URL ||
      "postgresql://postgres:postgres@localhost:5432/cpen_dept_db",
  });

// Make sure every new connection can resolve unqualified table/function
// names against the `dept` schema (e.g. get_outstanding_fees()).
pool.on("connect", (client) => {
  client.query("SET search_path TO dept, public");
});

if (process.env.NODE_ENV !== "production") {
  globalForPg.pgPool = pool;
}

export async function query(text, params) {
  const res = await pool.query(text, params);
  return res;
}
