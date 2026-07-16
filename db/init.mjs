// Applies db/schema.sql to the database at DATABASE_URL.
// Usage: DATABASE_URL="postgres://..." npm run db:init
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local or pass it inline.");
  process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sql = neon(url);
const schema = readFileSync(path.join(__dirname, "schema.sql"), "utf8");

// neon() executes one statement per call, so split on semicolons at line ends.
const statements = schema
  .split(/;\s*\n/)
  .map((s) => s.trim())
  .filter((s) => s.length > 0 && !s.startsWith("--"));

for (const statement of statements) {
  await sql(statement);
  console.log("OK:", statement.slice(0, 60).replace(/\n/g, " "), "...");
}

console.log("Schema applied successfully.");
