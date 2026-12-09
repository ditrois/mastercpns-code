import { sql } from "drizzle-orm";
import type { Db } from "@/db";
import { awalBulanWib } from "@/lib/wib";

export type JenisPapan = "bulanan" | "sepanjang-masa";

export type BarisPeringkat = {
  userId: string;
  displayName: string;
  xp: number;
  peringkat: number;
};

export type PapanPeringkat = {
  top: BarisPeringkat[];
  saya: BarisPeringkat | null;
};

export const TOP_N = 20;

/** Susun hasil kueri menjadi papan: top-N + baris milik pengguna. */
export function susunPapan(
  semua: BarisPeringkat[],
  userId: string,
): PapanPeringkat {
  return {
    top: semua.filter((b) => b.peringkat <= TOP_N),
    saya: semua.find((b) => b.userId === userId) ?? null,
  };
}

/**
 * Papan peringkat XP: "bulanan" (sejak tanggal 1 pukul 00:00 WIB) atau
 * "sepanjang-masa" (seluruh XP). Top 20 + peringkat pengguna sendiri.
 */
export async function papanPeringkat(
  db: Db,
  userId: string,
  jenis: JenisPapan,
  now = new Date(),
): Promise<PapanPeringkat> {
  const filterWaktu =
    jenis === "bulanan"
      ? sql`WHERE created_at >= ${awalBulanWib(now).toISOString()}::timestamptz`
      : sql``;

  const baris = await db.execute<{
    user_id: string;
    display_name: string;
    xp: number;
    peringkat: number;
  }>(sql`
    WITH agregat AS (
      SELECT user_id, SUM(amount)::int AS xp
      FROM xp_events
      ${filterWaktu}
      GROUP BY user_id
    ),
    peringkat AS (
      SELECT a.user_id, a.xp,
             RANK() OVER (ORDER BY a.xp DESC)::int AS peringkat
      FROM agregat a
    )
    SELECT p.user_id, u.display_name, p.xp, p.peringkat
    FROM peringkat p
    JOIN users u ON u.id = p.user_id
    WHERE p.peringkat <= ${TOP_N} OR p.user_id = ${userId}
    ORDER BY p.peringkat ASC
  `);

  return susunPapan(
    baris.map((b) => ({
      userId: b.user_id,
      displayName: b.display_name,
      xp: b.xp,
      peringkat: b.peringkat,
    })),
    userId,
  );
}

export type PapanTampil = {
  jenis: JenisPapan;
  papan: PapanPeringkat;
  /** true bila diminta bulanan tetapi kosong sehingga jatuh ke sepanjang masa */
  fallback: boolean;
};

/** Default bulanan; bila bulanan kosong, tampilkan sepanjang masa. */
export async function papanUntukTampil(
  db: Db,
  userId: string,
  diminta: JenisPapan,
  now = new Date(),
): Promise<PapanTampil> {
  const papan = await papanPeringkat(db, userId, diminta, now);
  if (diminta === "bulanan" && papan.top.length === 0) {
    return {
      jenis: "sepanjang-masa",
      papan: await papanPeringkat(db, userId, "sepanjang-masa", now),
      fallback: true,
    };
  }
  return { jenis: diminta, papan, fallback: false };
}
