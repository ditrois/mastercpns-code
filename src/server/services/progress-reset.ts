import { and, eq, inArray } from "drizzle-orm";
import type { Db } from "@/db";
import { lessonProgress, lessons, units } from "@/db/schema";
import type { KategoriSkd } from "@/lib/constants";

/**
 * Hapus progres seluruh pelajaran pada satu jalur. XP tetap — hanya status
 * "selesai" yang direset. Mengembalikan jumlah baris yang dihapus.
 */
export async function resetProgresJalur(
  db: Db,
  userId: string,
  kategori: KategoriSkd,
): Promise<number> {
  const pelajaranJalur = await db
    .select({ id: lessons.id })
    .from(lessons)
    .innerJoin(units, eq(lessons.unitId, units.id))
    .where(eq(units.category, kategori));
  if (pelajaranJalur.length === 0) return 0;

  const dihapus = await db
    .delete(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, userId),
        inArray(
          lessonProgress.lessonId,
          pelajaranJalur.map((p) => p.id),
        ),
      ),
    )
    .returning({ lessonId: lessonProgress.lessonId });
  return dihapus.length;
}
