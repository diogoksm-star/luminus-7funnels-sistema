// Uso pontual: aplica um arquivo .sql no Postgres do Supabase.
//   node scripts/apply-sql.mjs supabase/marketing-dashboard.sql
// Credenciais vem por env (PGHOST/PGPORT/PGUSER/PGPASSWORD/PGDATABASE),
// nunca commitadas. Campos separados pra evitar problema de senha com
// caracteres especiais em connection string.
import { readFileSync } from "node:fs";
import pg from "pg";

const file = process.argv[2];
if (!file) throw new Error("Passe o caminho do .sql.");

const sql = readFileSync(file, "utf8");
const client = new pg.Client({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT ?? 5432),
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE ?? "postgres",
  ssl: { rejectUnauthorized: false },
});

await client.connect();
try {
  await client.query(sql);
  console.log(`OK: ${file} aplicado.`);
} finally {
  await client.end();
}
