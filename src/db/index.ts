import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = ReturnType<typeof createDb>;

export function createDb(url: string) {
  // prepare: false — wajib untuk PgBouncer/Neon pooled connection
  const client = postgres(url, { prepare: false });
  return drizzle(client, { schema });
}

let _db: Db | undefined;

export function getDb(): Db {
  if (!_db) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL belum disetel");
    _db = createDb(url);
  }
  return _db;
}
