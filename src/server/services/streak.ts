import { sql } from "drizzle-orm";
import type { Db } from "@/db";
import { awalPekanWib, kemarinWib, tanggalWib } from "@/lib/wib";
import { tambahXp, XP } from "./xp";

export type HasilRuntun = {
  runtun: number;
  bertambah: boolean;
  bonusXp: number;
  /** true bila runtun diselamatkan streak freeze (premium, 1×/pekan) */
  freezeDipakai: boolean;
};

const HARI_MS = 24 * 60 * 60 * 1000;

/**
 * Catat aktivitas ber-XP hari ini (batas hari WIB, dihitung server-side).
 * UPDATE ber-guard: submit ganda pada hari yang sama tidak berefek.
 * Premium: bolong tepat 1 hari diselamatkan streak freeze, maks 1× per
 * pekan WIB — otomatis, tanpa tombol.
 */
export async function catatAktivitas(
  db: Db,
  userId: string,
  now = new Date(),
): Promise<HasilRuntun> {
  const hariIni = tanggalWib(now);
  const kemarin = kemarinWib(now);
  const lusaKemarin = tanggalWib(new Date(now.getTime() - 2 * HARI_MS));
  // batas pemakaian freeze: sekali per pekan (Senin WIB)
  const seninPekanIni = tanggalWib(awalPekanWib(now));
  const nowSql = sql`${now.toISOString()}::timestamptz`;

  const lanjutBiasa = sql`last_activity_date = ${kemarin}::date`;
  const bolehFreeze = sql`(
    premium_until IS NOT NULL AND premium_until > ${nowSql}
    AND last_activity_date = ${lusaKemarin}::date
    AND (last_freeze_at IS NULL OR last_freeze_at < ${seninPekanIni}::date)
  )`;

  const baris = await db.execute<{
    current_streak: number;
    last_freeze_at: string | null;
  }>(sql`
    UPDATE users SET
      current_streak = CASE
        WHEN ${lanjutBiasa} THEN current_streak + 1
        WHEN ${bolehFreeze} THEN current_streak + 1
        ELSE 1
      END,
      longest_streak = GREATEST(longest_streak, CASE
        WHEN ${lanjutBiasa} THEN current_streak + 1
        WHEN ${bolehFreeze} THEN current_streak + 1
        ELSE 1
      END),
      last_freeze_at = CASE
        WHEN ${bolehFreeze} THEN ${hariIni}::date
        ELSE last_freeze_at
      END,
      last_activity_date = ${hariIni}::date
    WHERE id = ${userId}
      AND last_activity_date IS DISTINCT FROM ${hariIni}::date
    RETURNING current_streak, last_freeze_at::text
  `);

  if (!baris[0]) {
    // Sudah tercatat hari ini — tidak ada perubahan
    const sekarang = await db.execute<{ current_streak: number }>(
      sql`SELECT current_streak FROM users WHERE id = ${userId}`,
    );
    if (!sekarang[0]) throw new Error("Pengguna tidak ditemukan");
    return {
      runtun: sekarang[0].current_streak,
      bertambah: false,
      bonusXp: 0,
      freezeDipakai: false,
    };
  }

  const runtun = baris[0].current_streak;
  const freezeDipakai = baris[0].last_freeze_at === hariIni;
  let bonusXp = 0;
  if (runtun === 7) bonusXp = XP.runtun7Hari;
  if (runtun === 30) bonusXp = XP.runtun30Hari;
  if (bonusXp > 0) await tambahXp(db, userId, bonusXp, "streak_bonus");

  return { runtun, bertambah: true, bonusXp, freezeDipakai };
}
