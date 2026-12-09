// Seed konten ke basis data dev: pnpm db:seed
import "dotenv/config";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "../src/db/schema";
import { hitungKonten, seedContent } from "../src/db/seed";

const url =
  process.env.DATABASE_URL ?? "postgres://postgres:postgres@localhost:5433/cpns";

async function main() {
  const client = postgres(url, { max: 1, onnotice: () => {} });
  const db = drizzle(client, { schema });

  await seedContent(db);
  console.log("Konten ter-seed:", await hitungKonten(db));

  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
