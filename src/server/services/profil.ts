import { eq, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { lessonProgress, users } from "@/db/schema";
import { riwayatTryout, type Attempt } from "./tryout";
import { totalXp } from "./xp";

export type StatistikProfil = {
  displayName: string;
  email: string;
  bergabung: Date;
  totalXp: number;
  runtunSaatIni: number;
  runtunTerbaik: number;
  pelajaranSelesai: number;
  riwayat: Attempt[];
};

export async function statistikProfil(
  db: Db,
  userId: string,
): Promise<StatistikProfil> {
  const [pengguna] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId));
  if (!pengguna) throw new Error("Pengguna tidak ditemukan");

  const [xp, [pelajaran], riwayat] = await Promise.all([
    totalXp(db, userId),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(lessonProgress)
      .where(eq(lessonProgress.userId, userId)),
    riwayatTryout(db, userId),
  ]);

  return {
    displayName: pengguna.displayName,
    email: pengguna.email,
    bergabung: pengguna.createdAt,
    totalXp: xp,
    runtunSaatIni: pengguna.currentStreak,
    runtunTerbaik: pengguna.longestStreak,
    pelajaranSelesai: pelajaran.n,
    riwayat: riwayat.filter((r) => r.submittedAt),
  };
}
