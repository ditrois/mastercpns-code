import { create } from "zustand";
import type { SoalTampil } from "@/server/services/lesson-session";
import type { UmpanBalikJawaban } from "@/server/actions/lesson";

export type FaseKuis =
  | "menjawab"
  | "umpan-balik"
  | "selesai"
  | "hati-habis";

export type ModeKuis = "pelajaran" | "latihan";

export type QuizState = {
  antrean: SoalTampil[];
  indeks: number;
  totalSoalAwal: number;
  /** id soal yang pernah dijawab salah (untuk akurasi percobaan pertama) */
  pernahSalah: Set<string>;
  /** jumlah jawaban benar yang sudah final (soal keluar dari antrean) */
  tuntas: number;
  fase: FaseKuis;
  mode: ModeKuis;
  opsiTerpilih: string | null;
  umpanBalik: UmpanBalikJawaban | null;
  hati: number;
  premium: boolean;

  mulai: (
    soal: SoalTampil[],
    hati: number,
    mode?: ModeKuis,
    premium?: boolean,
  ) => void;
  pilihOpsi: (optionId: string) => void;
  terimaUmpanBalik: (umpan: UmpanBalikJawaban) => void;
  /** Selaraskan hati dengan nilai otoritatif dari server (setelah sync latar). */
  reconcileHati: (hati: number, premium: boolean) => void;
  lanjut: () => void;
};

export const useQuizStore = create<QuizState>((set, get) => ({
  antrean: [],
  indeks: 0,
  totalSoalAwal: 0,
  pernahSalah: new Set(),
  tuntas: 0,
  fase: "menjawab",
  mode: "pelajaran",
  opsiTerpilih: null,
  umpanBalik: null,
  hati: 1,
  premium: false,

  mulai: (soal, hati, mode = "pelajaran", premium = false) =>
    set({
      antrean: [...soal],
      indeks: 0,
      totalSoalAwal: soal.length,
      pernahSalah: new Set(),
      tuntas: 0,
      fase: "menjawab",
      mode,
      opsiTerpilih: null,
      umpanBalik: null,
      hati,
      premium,
    }),

  pilihOpsi: (optionId) => {
    if (get().fase !== "menjawab") return;
    set({ opsiTerpilih: optionId });
  },

  terimaUmpanBalik: (umpan) => {
    const { antrean, indeks, pernahSalah, mode } = get();
    const soal = antrean[indeks];
    const salahBaru = new Set(pernahSalah);
    if (!umpan.benar) salahBaru.add(soal.id);
    void mode;
    // Selalu tampilkan umpan balik instan dulu. Transisi "hati habis"
    // dipicu oleh reconcileHati (setelah server mencatat kesalahan + kurangi
    // hati) agar kesalahan pasti tersimpan sebelum layar habis muncul.
    set({
      fase: "umpan-balik",
      umpanBalik: umpan,
      hati: umpan.hati,
      premium: umpan.premium,
      pernahSalah: salahBaru,
    });
  },

  reconcileHati: (hati, premium) => {
    const { mode, umpanBalik, fase } = get();
    if (premium) {
      set({ premium });
      return;
    }
    // Jawaban salah di pelajaran yang menghabiskan hati → layar hati habis,
    // hanya bila masih di fase umpan-balik (pengguna belum menekan Lanjut).
    const habis =
      mode === "pelajaran" &&
      !!umpanBalik &&
      !umpanBalik.benar &&
      hati <= 0 &&
      fase === "umpan-balik";
    set({ hati, premium, fase: habis ? "hati-habis" : fase });
  },

  lanjut: () => {
    const { antrean, indeks, umpanBalik, tuntas } = get();
    if (!umpanBalik) return;

    const antreanBaru = [...antrean];
    let tuntasBaru = tuntas;
    if (umpanBalik.benar) {
      tuntasBaru += 1;
    } else {
      // Duolingo-style: soal yang salah diulang di akhir antrean
      antreanBaru.push(antrean[indeks]);
    }

    const indeksBaru = indeks + 1;
    set({
      antrean: antreanBaru,
      indeks: indeksBaru,
      tuntas: tuntasBaru,
      opsiTerpilih: null,
      umpanBalik: null,
      fase: indeksBaru >= antreanBaru.length ? "selesai" : "menjawab",
    });
  },
}));

/** Akurasi percobaan pertama: soal unik yang tak pernah salah / total. */
export function hitungBenarPertama(state: {
  totalSoalAwal: number;
  pernahSalah: Set<string>;
}): number {
  return state.totalSoalAwal - state.pernahSalah.size;
}

/**
 * Progres bar: soal tuntas / jumlah soal awal.
 *
 * Memakai `totalSoalAwal` sebagai penyebut, BUKAN `antrean.length`. Jawaban
 * salah mengantre ulang soal sehingga `antrean` membesar; bila dipakai sebagai
 * penyebut, bar malah terisi lebih sedikit dan tak pernah penuh meski semua
 * soal akhirnya benar. Dengan `totalSoalAwal`, bar mencapai 100% tepat saat
 * semua soal unik tuntas.
 */
export function hitungProgres(state: {
  tuntas: number;
  totalSoalAwal: number;
}): number {
  if (state.totalSoalAwal === 0) return 0;
  return Math.round((state.tuntas / state.totalSoalAwal) * 100);
}
