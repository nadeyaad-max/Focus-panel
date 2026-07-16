import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL is not set. Add it to .env.local (dev) or your Vercel project's Environment Variables (prod)."
  );
}

// neon() gives a tagged-template SQL function that opens a fresh HTTP-based
// connection per query — ideal for serverless functions since there's no
// pool to exhaust across invocations.
export const sql = neon(process.env.DATABASE_URL);
