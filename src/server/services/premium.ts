import { sql } from "drizzle-orm";
import type { Db } from "@/db";

/** Premium aktif selama premiumUntil di masa depan. */
export function premiumAktif(
  premiumUntil: Date | null,
  now = new Date(),
): boolean {
  return premiumUntil !== null && premiumUntil.getTime() > now.getTime();
}

export type StatusPremium = {
  premium: boolean;
  sampai: Date | null;
};

export async function getStatusPremium(
  db: Db,
  userId: string,
  now = new Date(),
): Promise<StatusPremium> {
  // Premium efektif = yang terjauh antara hibah QRIS (premium_until) dan
  // langganan toko (iap_premium_until). Dipisah agar refund toko tidak
  // menghapus hari yang sudah dibayar via QRIS, dan sebaliknya.
  const baris = await db.execute<{
    premium_until: Date | null;
    iap_premium_until: Date | null;
  }>(
    sql`SELECT premium_until, iap_premium_until FROM users WHERE id = ${userId}`,
  );
  if (!baris[0]) throw new Error("Pengguna tidak ditemukan");

  const kandidat = [baris[0].premium_until, baris[0].iap_premium_until]
    .filter((v): v is Date => v !== null)
    .map((v) => new Date(v));
  const sampai =
    kandidat.length === 0
      ? null
      : new Date(Math.max(...kandidat.map((d) => d.getTime())));

  return { premium: premiumAktif(sampai, now), sampai };
}

/**
 * Tambahkan masa premium `hari` hari: menumpuk dari sisa masa aktif bila
 * masih premium, atau mulai dari sekarang bila sudah lewat/belum pernah.
 */
export async function tambahMasaPremium(
  db: Db,
  userId: string,
  hari: number,
  now = new Date(),
): Promise<Date> {
  const nowSql = sql`${now.toISOString()}::timestamptz`;
  const baris = await db.execute<{ premium_until: Date }>(sql`
    UPDATE users SET premium_until =
      GREATEST(COALESCE(premium_until, ${nowSql}), ${nowSql})
      + (${hari} * INTERVAL '1 day')
    WHERE id = ${userId}
    RETURNING premium_until
  `);
  if (!baris[0]) throw new Error("Pengguna tidak ditemukan");
  return new Date(baris[0].premium_until);
}

/**
 * Cabut akses premium: kosongkan KEDUA sumber (hibah QRIS dan langganan toko)
 * sehingga pengguna kembali non-premium seketika. Untuk membatalkan pemberian
 * premium yang keliru.
 */
export async function cabutPremium(db: Db, userId: string): Promise<void> {
  const baris = await db.execute<{ id: string }>(sql`
    UPDATE users SET premium_until = NULL, iap_premium_until = NULL
    WHERE id = ${userId}
    RETURNING id
  `);
  if (!baris[0]) throw new Error("Pengguna tidak ditemukan");
}
