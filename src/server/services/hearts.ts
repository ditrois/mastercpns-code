import { sql } from "drizzle-orm";
import type { Db } from "@/db";
import { premiumAktif } from "./premium";

// Pengguna gratis: 3 hati, pulih +1 per jam. Premium: hati tanpa batas.
export const HATI_MAKS = 3;
export const REGEN_DETIK = 60 * 60;

/** Rumus hati efektif (dipakai juga oleh SQL — jaga tetap selaras). */
export function hitungHatiEfektif(
  tersimpan: number,
  anchor: Date,
  now: Date,
): number {
  const interval = Math.floor(
    (now.getTime() - anchor.getTime()) / 1000 / REGEN_DETIK,
  );
  return Math.min(HATI_MAKS, tersimpan + Math.max(0, interval));
}

/** Detik menuju hati berikutnya, atau null bila sudah penuh. */
export function detikMenujuRegen(
  tersimpan: number,
  anchor: Date,
  now: Date,
): number | null {
  if (hitungHatiEfektif(tersimpan, anchor, now) >= HATI_MAKS) return null;
  const berlalu = Math.floor((now.getTime() - anchor.getTime()) / 1000);
  return REGEN_DETIK - (berlalu % REGEN_DETIK);
}

export type StatusHati = {
  /** true → hati tanpa batas, `hati` diabaikan */
  premium: boolean;
  hati: number;
  detikMenujuRegen: number | null;
};

export async function getHati(
  db: Db,
  userId: string,
  now = new Date(),
): Promise<StatusHati> {
  const baris = await db.execute<{
    hearts: number;
    hearts_updated_at: Date;
    premium_until: Date | null;
  }>(sql`
    SELECT hearts, hearts_updated_at, premium_until
    FROM users WHERE id = ${userId}
  `);
  const u = baris[0];
  if (!u) throw new Error("Pengguna tidak ditemukan");

  if (premiumAktif(u.premium_until ? new Date(u.premium_until) : null, now)) {
    return { premium: true, hati: HATI_MAKS, detikMenujuRegen: null };
  }

  const anchor = new Date(u.hearts_updated_at);
  return {
    premium: false,
    hati: hitungHatiEfektif(u.hearts, anchor, now),
    detikMenujuRegen: detikMenujuRegen(u.hearts, anchor, now),
  };
}

export type HasilKurangiHati =
  | { premium: true; hati: null }
  | { premium: false; hati: number | null };

/**
 * Kurangi satu hati secara atomik (regen malas dihitung dalam pernyataan yang
 * sama). Premium tidak pernah kehilangan hati. Satu UPDATE ber-guard — aman
 * terhadap race tanpa SELECT-then-UPDATE. `hati: null` berarti sudah habis.
 */
export async function kurangiHati(
  db: Db,
  userId: string,
  now = new Date(),
): Promise<HasilKurangiHati> {
  const nowSql = sql`${now.toISOString()}::timestamptz`;
  const efektif = sql`LEAST(${HATI_MAKS}, hearts + GREATEST(0, FLOOR(EXTRACT(EPOCH FROM (${nowSql} - hearts_updated_at)) / ${REGEN_DETIK})))::int`;

  // Guard premium ada DI DALAM pernyataan yang sama — tetap bebas race
  const baris = await db.execute<{ hearts: number }>(sql`
    UPDATE users SET
      hearts = ${efektif} - 1,
      hearts_updated_at = CASE
        WHEN ${efektif} >= ${HATI_MAKS} THEN ${nowSql}
        ELSE hearts_updated_at
          + (GREATEST(0, FLOOR(EXTRACT(EPOCH FROM (${nowSql} - hearts_updated_at)) / ${REGEN_DETIK}))::int * ${REGEN_DETIK} * INTERVAL '1 second')
      END
    WHERE id = ${userId} AND ${efektif} > 0
      AND (premium_until IS NULL OR premium_until <= ${nowSql})
    RETURNING hearts
  `);
  if (baris[0]) return { premium: false, hati: baris[0].hearts };

  // Tidak ada baris terubah: premium, atau hati memang habis
  const status = await getHati(db, userId, now);
  if (status.premium) return { premium: true, hati: null };
  return { premium: false, hati: status.hati > 0 ? status.hati : null };
}
