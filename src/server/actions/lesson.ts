"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { getCurrentUser } from "@/server/auth/current-user";
import { nilaiJawabanSoal } from "@/server/services/grading";
import { getHati, kurangiHati } from "@/server/services/hearts";
import {
  catatKesalahan,
  hapusKesalahan,
  selesaikanLatihan,
  type HasilLatihan,
} from "@/server/services/latihan";
import {
  selesaikanPelajaran,
  type HasilPelajaran,
} from "@/server/services/lesson-session";
import {
  BATCH_UNIT,
  filterJalur,
  getJalurBelajar,
  hitungWindow,
} from "@/server/services/lessons";
import { getStatusPremium } from "@/server/services/premium";
import { resetProgresJalur } from "@/server/services/progress-reset";

const skemaJawab = z.object({
  questionId: z.uuid(),
  optionId: z.uuid(),
  mode: z.enum(["pelajaran", "latihan"]).default("pelajaran"),
});

export type UmpanBalikJawaban = {
  benar: boolean;
  kunciOptionId: string;
  kunciLabel: string;
  bobot: number | null;
  pembahasan: string;
  /** true → hati tanpa batas; nilai `hati` diabaikan */
  premium: boolean;
  hati: number;
};

export async function jawabSoalAction(input: {
  questionId: string;
  optionId: string;
  mode?: "pelajaran" | "latihan";
}): Promise<UmpanBalikJawaban> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");

  const { questionId, optionId, mode } = skemaJawab.parse(input);
  const db = getDb();

  const hasil = await nilaiJawabanSoal(db, questionId, optionId);

  let premium: boolean;
  let hati: number;
  if (hasil.benar) {
    // hanya latihan yang menghapus kesalahan — jawaban benar pada antrean
    // ulangan pelajaran tidak menggugurkan bahan latihan
    if (mode === "latihan") await hapusKesalahan(db, user.id, questionId);
    const status = await getHati(db, user.id);
    premium = status.premium;
    hati = status.hati;
  } else if (mode === "latihan") {
    // latihan tidak menghukum: hati tetap, kesalahan tetap tercatat
    const status = await getHati(db, user.id);
    premium = status.premium;
    hati = status.hati;
  } else {
    await catatKesalahan(db, user.id, questionId);
    const dikurangi = await kurangiHati(db, user.id);
    premium = dikurangi.premium;
    hati = dikurangi.hati ?? 0;
  }

  return {
    benar: hasil.benar,
    kunciOptionId: hasil.kunciOptionId,
    kunciLabel: hasil.kunciLabel,
    bobot: hasil.bobot,
    pembahasan: hasil.pembahasan,
    premium,
    hati,
  };
}

const skemaSelesai = z.object({
  lessonId: z.uuid(),
  benarPercobaanPertama: z.int().min(0).max(5),
});

export async function selesaikanPelajaranAction(input: {
  lessonId: string;
  benarPercobaanPertama: number;
}): Promise<HasilPelajaran> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");

  const { lessonId, benarPercobaanPertama } = skemaSelesai.parse(input);
  return selesaikanPelajaran(getDb(), user.id, lessonId, benarPercobaanPertama);
}

export async function selesaikanLatihanAction(): Promise<HasilLatihan> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");
  return selesaikanLatihan(getDb(), user.id);
}

/** Hapus progres satu jalur belajar pengguna (XP tetap). */
export async function resetProgressAction(input: {
  kategori: "TWK" | "TIU" | "TKP";
}) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");
  const { kategori } = z
    .object({ kategori: z.enum(["TWK", "TIU", "TKP"]) })
    .parse(input);
  await resetProgresJalur(getDb(), user.id, kategori);
  revalidatePath("/belajar");
}

/**
 * View-model jalur belajar untuk render client-first (local-first).
 * Semua logika window/pagination tetap di server (satu sumber kebenaran);
 * klien hanya menampilkan + men-cache hasilnya.
 */
const skemaFilterJalur = z.object({
  dari: z.number().int().min(0).optional(),
  kategori: z.enum(["TWK", "TIU", "TKP"]).optional(),
  pencarian: z.string().trim().max(80).optional(),
});

export async function ambilJalurBelajarAction(input: {
  dari?: number;
  kategori?: "TWK" | "TIU" | "TKP";
  pencarian?: string;
} = {}) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");
  const {
    dari,
    kategori: kategoriInput,
    pencarian,
  } = skemaFilterJalur.parse(input);
  const kategori = kategoriInput ?? "TWK";
  const db = getDb();
  const premium = (await getStatusPremium(db, user.id)).premium;
  const jalur = await getJalurBelajar(db, user.id, kategori, premium);
  const hasilFilter = filterJalur(jalur, kategori, pencarian);
  const { units, dari: dariAktual, total } = hitungWindow(hasilFilter, dari);

  return {
    units,
    dari: dariAktual,
    total,
    batch: BATCH_UNIT,
    hasAbove: dariAktual > 0,
    hasBelow: dariAktual + BATCH_UNIT < total,
    dariAtas: Math.max(0, dariAktual - BATCH_UNIT),
    dariBawah: dariAktual + BATCH_UNIT,
  };
}
