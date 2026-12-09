import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import * as schema from "../../src/db/schema";
import { seedContent } from "../../src/db/seed";
import { TEST_DATABASE_URL } from "./test-db-url";

export default async function setup() {
  const client = postgres(TEST_DATABASE_URL, {
    max: 1,
    onnotice: () => {},
  });
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: "./drizzle" });
  // Konten di-seed sekali per run; truncate users (CASCADE) tak menyentuhnya
  await seedContent(db);
  await client.end();
}
