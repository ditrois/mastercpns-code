// Menyiapkan basis data uji untuk Playwright: migrasi + data deterministik.
// Pemakaian: pnpm seed:e2e  (memakai TEST_DATABASE_URL)
import "dotenv/config";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import * as schema from "../src/db/schema";
import { seedContent } from "../src/db/seed";
import { hashPassword } from "../src/server/auth/password";

const { users } = schema;

const url =
  process.env.TEST_DATABASE_URL ??
  "postgres://postgres:postgres@localhost:5433/cpns_test";

// Kredensial deterministik yang dipakai spec e2e
export const PENGGUNA_E2E = {
  email: "tester@cpns.test",
  password: "sandi-rahasia1",
  displayName: "Tester",
};

async function main() {
  const client = postgres(url, { max: 1, onnotice: () => {} });
  const db = drizzle(client, { schema });

  await migrate(db, { migrationsFolder: "./drizzle" });
  await seedContent(db);

  await db.execute(sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`);
  const kataSandi = await hashPassword(PENGGUNA_E2E.password);

  const [tester] = await db
    .insert(users)
    .values({
      email: PENGGUNA_E2E.email,
      passwordHash: kataSandi,
      displayName: PENGGUNA_E2E.displayName,
    })
    .returning();

  // Rival deterministik untuk papan peringkat & profil
  const [juara] = await db
    .insert(users)
    .values({
      email: "juara@cpns.test",
      passwordHash: kataSandi,
      displayName: "Juara",
      currentStreak: 3,
      longestStreak: 5,
    })
    .returning();

  // Pengguna premium deterministik (aktif 30 hari sejak seed)
  await db.insert(users).values({
    email: "premium@cpns.test",
    passwordHash: kataSandi,
    displayName: "Sultan",
    premiumUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  // Admin deterministik
  await db.insert(users).values({
    email: "admin@cpns.test",
    passwordHash: kataSandi,
    displayName: "Admin",
    role: "admin",
  });

  // XP pekan berjalan (seed dijalankan sesaat sebelum tes)
  const tadi = new Date(Date.now() - 60 * 1000);
  await db.insert(schema.xpEvents).values([
    { userId: juara.id, amount: 100, source: "tryout", createdAt: tadi },
    { userId: juara.id, amount: 30, source: "lesson", createdAt: tadi },
    { userId: tester.id, amount: 10, source: "practice", createdAt: tadi },
  ]);

  await client.end();
  console.log("Basis data e2e siap:", url.replace(/:[^:@/]+@/, ":***@"));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
