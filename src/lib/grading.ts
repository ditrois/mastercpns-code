import type { KategoriSkd } from "@/lib/constants";

// Logika penilaian MURNI (tanpa DB) — dipakai server DAN klien.
// Menjalankannya di klien memungkinkan umpan balik "benar/salah" instan
// tanpa menunggu jaringan; server tetap dipanggil di latar untuk mencatat.

/** Ambang TKP dalam mode pelajaran: bobot ≥ 4 dihitung benar untuk hati. */
export const AMBANG_TKP_BENAR = 4;

export type OpsiKunci = {
  id: string;
  label: string;
  isCorrect: boolean | null;
  weight: number | null;
};

export type HasilPenilaian = {
  benar: boolean;
  /** Opsi terbaik: kunci MCQ, atau bobot-5 untuk TKP */
  kunciOptionId: string;
  kunciLabel: string;
  /** Bobot opsi terpilih (khusus TKP) */
  bobot: number | null;
};

export function nilaiJawaban(
  category: KategoriSkd,
  options: OpsiKunci[],
  selectedOptionId: string,
): HasilPenilaian {
  const terpilih = options.find((o) => o.id === selectedOptionId);
  if (!terpilih) throw new Error("Opsi tidak ditemukan pada soal ini");

  if (category === "TKP") {
    const terbaik = options.find((o) => o.weight === 5);
    if (!terbaik) throw new Error("Soal TKP tanpa opsi berbobot 5");
    return {
      benar: (terpilih.weight ?? 0) >= AMBANG_TKP_BENAR,
      kunciOptionId: terbaik.id,
      kunciLabel: terbaik.label,
      bobot: terpilih.weight,
    };
  }

  const kunci = options.find((o) => o.isCorrect === true);
  if (!kunci) throw new Error("Soal MCQ tanpa kunci jawaban");
  return {
    benar: terpilih.id === kunci.id,
    kunciOptionId: kunci.id,
    kunciLabel: kunci.label,
    bobot: null,
  };
}
