// Angkat pengguna menjadi admin: pnpm tsx scripts/jadikan-admin.ts email@x.id
// Terhadap basis data pada DATABASE_URL (produksi: jalankan dengan URL Neon).
import "dotenv/config";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Pemakaian: tsx scripts/jadikan-admin.ts <email>");
  process.exit(1);
}

const url =
  process.env.DATABASE_URL ?? "postgres://postgres:postgres@localhost:5433/cpns";

async function main() {
  const client = postgres(url, { max: 1, onnotice: () => {} });
  const db = drizzle(client, { schema });

  const hasil = await db
    .update(schema.users)
    .set({ role: "admin" })
    .where(eq(schema.users.email, email))
    .returning({ email: schema.users.email });

  if (hasil.length === 0) {
    console.error(`Pengguna ${email} tidak ditemukan`);
    process.exit(1);
  }
  console.log(`${hasil[0].email} kini admin ✓`);
  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
