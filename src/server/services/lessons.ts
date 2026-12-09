import { asc, eq } from "drizzle-orm";
import type { Db } from "@/db";
import { lessonProgress, lessons, units } from "@/db/schema";
import type { KategoriSkd } from "@/lib/constants";

/** Unit 11+ membutuhkan premium; pengguna gratis harus tunggu 1 jam antar unit. */
export const UNIT_GRATIS_MAKS = 10;
export const COOLDOWN_UNIT_DETIK = 60 * 60; // 1 jam
export const BATCH_UNIT = 10;

export type UnitWindow = {
  /** Subset units to display */
  units: UnitNode[];
  /** 0-based start index within the full list */
  dari: number;
  /** Total unit count */
  total: number;
};

/**
 * Slice a unit list into a display window of BATCH_UNIT.
 * When `dari` is not provided, the window is centered on the first "aktif"
 * unit (or the last unit if all are complete).
 */
export function hitungWindow(
  semua: UnitNode[],
  dari?: number,
): UnitWindow {
  const total = semua.length;
  let start: number;
  if (dari !== undefined) {
    start = Math.max(0, Math.min(dari, Math.max(0, total - BATCH_UNIT)));
  } else {
    // Find first non-selesai unit (the active/upcoming one)
    const aktifIdx = semua.findIndex((u) =>
      u.pelajaran.some((p) => p.status !== "selesai"),
    );
    const pivot = aktifIdx >= 0 ? aktifIdx : total - 1;
    // Place pivot near centre of the window
    start = Math.max(0, pivot - Math.floor(BATCH_UNIT / 2));
    start = Math.min(start, Math.max(0, total - BATCH_UNIT));
  }
  return { units: semua.slice(start, start + BATCH_UNIT), dari: start, total };
}

export type StatusPelajaran = "selesai" | "terbuka" | "terkunci";

export type PelajaranNode = {
  id: string;
  title: string;
  status: StatusPelajaran;
  bestScore: number | null;
};

export type UnitNode = {
  id: string;
  slug: string;
  title: string;
  description: string;
  /** Kategori SKD unit ini (TWK/TIU/TKP) untuk ditampilkan sebagai label */
  category: KategoriSkd;
  pelajaran: PelajaranNode[];
  /** Unit ini membutuhkan premium (> unit ke-UNIT_GRATIS_MAKS) */
  premiumGate: boolean;
  /** Pengguna gratis harus tunggu sampai waktu ini sebelum bisa mulai unit ini */
  cooldownSampai: Date | null;
};

/** Filter kategori/topik tanpa mengubah status progres global tiap unit. */
export function filterJalur(
  semua: UnitNode[],
  kategori?: KategoriSkd,
  pencarian?: string,
): UnitNode[] {
  const kata = pencarian?.trim().toLocaleLowerCase("id") ?? "";
  return semua.filter((unit) => {
    if (kategori && unit.category !== kategori) return false;
    if (!kata) return true;
    return [
      unit.title,
      unit.description,
      unit.category,
    ].some((nilai) => nilai.toLocaleLowerCase("id").includes(kata));
  });
}

/**
 * Status diturunkan, tidak pernah disimpan: pelajaran pertama pada jalur
 * yang belum selesai paling awal menjadi satu-satunya pelajaran terbuka.
 * `urutan` harus sudah terurut (unit lalu pelajaran).
 */
export function turunkanStatus(
  urutan: { id: string }[],
  selesai: ReadonlySet<string>,
): Map<string, StatusPelajaran> {
  const hasil = new Map<string, StatusPelajaran>();
  const aktif = urutan.findIndex((pelajaran) => !selesai.has(pelajaran.id));
  for (const [i, pelajaran] of urutan.entries()) {
    if (selesai.has(pelajaran.id)) {
      hasil.set(pelajaran.id, "selesai");
    } else if (i === aktif) {
      hasil.set(pelajaran.id, "terbuka");
    } else {
      hasil.set(pelajaran.id, "terkunci");
    }
  }
  return hasil;
}

export async function getJalurBelajar(
  db: Db,
  userId: string,
  category: KategoriSkd,
  premium = false,
  now = new Date(),
): Promise<UnitNode[]> {
  const baris = await db
    .select({
      unitId: units.id,
      unitSlug: units.slug,
      unitTitle: units.title,
      unitDescription: units.description,
      lessonId: lessons.id,
      lessonTitle: lessons.title,
    })
    .from(units)
    .innerJoin(lessons, eq(lessons.unitId, units.id))
    .where(eq(units.category, category))
    .orderBy(asc(units.orderIndex), asc(lessons.orderIndex));

  const progres = await db
    .select({
      lessonId: lessonProgress.lessonId,
      bestScore: lessonProgress.bestScore,
      completedAt: lessonProgress.completedAt,
    })
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, userId));
  const selesai = new Set(progres.map((p) => p.lessonId));
  const skor = new Map(progres.map((p) => [p.lessonId, p.bestScore]));
  const selesaiAt = new Map(progres.map((p) => [p.lessonId, p.completedAt]));

  const status = turunkanStatus(
    baris.map((b) => ({ id: b.lessonId })),
    selesai,
  );

  const hasil: UnitNode[] = [];
  for (const b of baris) {
    let unit = hasil.at(-1);
    if (!unit || unit.id !== b.unitId) {
      unit = {
        id: b.unitId,
        slug: b.unitSlug,
        title: b.unitTitle,
        description: b.unitDescription,
        category,
        pelajaran: [],
        premiumGate: false,
        cooldownSampai: null,
      };
      hasil.push(unit);
    }
    if (unit) {
      unit.pelajaran.push({
        id: b.lessonId,
        title: b.lessonTitle,
        status: status.get(b.lessonId) ?? "terkunci",
        bestScore: skor.get(b.lessonId) ?? null,
      });
    }
  }

  for (const [unitIdx, unit] of hasil.entries()) {
    if (premium) continue;
    if (unitIdx >= UNIT_GRATIS_MAKS) {
      unit.premiumGate = true;
      continue;
    }
    if (unitIdx === 0) continue;

    let terakhirSelesai: Date | null = null;
    for (const pelajaran of hasil[unitIdx - 1].pelajaran) {
      const waktu = selesaiAt.get(pelajaran.id);
      if (waktu && (!terakhirSelesai || waktu > terakhirSelesai)) {
        terakhirSelesai = waktu;
      }
    }
    if (terakhirSelesai) {
      const batasMs = terakhirSelesai.getTime() + COOLDOWN_UNIT_DETIK * 1000;
      if (now.getTime() < batasMs) unit.cooldownSampai = new Date(batasMs);
    }
  }

  return hasil;
}
