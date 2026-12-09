import { sql } from "drizzle-orm";
import { createDb, type Db } from "@/db";
import { buatSesiApi } from "@/server/api/auth";
import { registerUser } from "@/server/services/auth";
import { TEST_DATABASE_URL } from "./test-db-url";

// Route handler memakai getDb(), yang membaca DATABASE_URL. Arahkan ke basis
// data tes. Aman meski import di-hoist: getDb() membaca env secara malas saat
// pertama dipanggil (di dalam handler), bukan saat modul dievaluasi.
process.env.DATABASE_URL ??= TEST_DATABASE_URL;

let _db: Db | undefined;

export function testDb(): Db {
  if (!_db) _db = createDb(TEST_DATABASE_URL);
  return _db;
}

// Kosongkan tabel yang bisa berubah antar-tes (tabel konten di-seed sekali per run)
export async function truncateMutableTables(db: Db) {
  await db.execute(
    sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`,
  );
}

/**
 * Buat pengguna + sesi bearer untuk menguji endpoint terlindungi.
 *
 * Memakai layanan `registerUser` langsung, BUKAN endpoint HTTP: API seluler
 * hanya menyediakan masuk lewat Google, sehingga tidak ada route pendaftaran
 * kata sandi yang bisa dipanggil. Layanannya sendiri tetap dipakai web.
 */
export async function sesiUji(
  db: Db,
  input: {
    email?: string;
    displayName?: string;
    whatsappNumber?: string;
  } = {},
): Promise<{ token: string; userId: string }> {
  const hasil = await registerUser(db, {
    email: input.email ?? "budi@cpns.test",
    password: "sandi-rahasia1",
    displayName: input.displayName ?? "Budi",
    whatsappNumber: input.whatsappNumber ?? "628123456789",
  });
  if (!hasil.ok) throw new Error(hasil.error);
  const { token } = await buatSesiApi(db, hasil.user.id);
  return { token, userId: hasil.user.id };
}

/** Header Authorization untuk token dari `sesiUji`. */
export function bearer(token: string): Record<string, string> {
  return { authorization: `Bearer ${token}` };
}
