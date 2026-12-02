import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { HttpError } from "../utils/httpError.js";
import * as schema from "./schema.js";

let client;
let db;

export function getDb() {
  if (db) return db;
  if (!process.env.DATABASE_URL) {
    throw new HttpError(503, "Database is not configured", "DATABASE_UNAVAILABLE");
  }

  client = postgres(process.env.DATABASE_URL);
  db = drizzle(client, { schema });
  return db;
}
