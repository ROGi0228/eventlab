import { Pool, types } from "pg";
import "dotenv/config";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set — copy server/.env.example to server/.env");
}

// Return `date` columns as plain "YYYY-MM-DD" strings instead of JS Date
// objects (pg's default), which JSON.stringify would otherwise convert to a
// full ISO datetime and shift by timezone.
types.setTypeParser(types.builtins.DATE, (value) => value);

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
