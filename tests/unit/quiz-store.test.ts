import { beforeEach, describe, expect, it } from "vitest";
import type { SoalTampil } from "@/server/services/lesson-session";
import {
  hitungBenarPertama,
  hitungProgres,
  useQuizStore,
} from "@/stores/quiz-store";

const soal = (id: string): SoalTampil => ({
  id,
  prompt: `Soal ${id}`,
  category: "TWK",
  pembahasan: "Karena begitu.",
  options: [
    { id: `${id}-a`, label: "A", content: "Opsi A", isCorrect: true, weight: null },
    { id: `${id}-b`, label: "B", content: "Opsi B", isCorrect: false, weight: null },
  ],
});

const umpan = (benar: boolean, hati = 1, premium = false) => ({
  benar,
  kunciOptionId: "x",
  kunciLabel: "A",
  bobot: null,
  pembahasan: "Karena begitu.",
  premium,
  hati,
});

describe("mesin status kuis", () => {
  beforeEach(() => {
    useQuizStore
      .getState()
      .mulai([soal("s1"), soal("s2"), soal("s3")], 1);
  });

  it("jawaban benar menuntaskan soal dan maju", () => {
    const s = useQuizStore.getState();
    s.pilihOpsi("s1-a");
    s.terimaUmpanBalik(umpan(true));
    expect(useQuizStore.getState().fase).toBe("umpan-balik");
    useQuizStore.getState().lanjut();

    const setelah = useQuizStore.getState();
    expect(setelah.indeks).toBe(1);
    expect(setelah.tuntas).toBe(1);
    expect(setelah.antrean).toHaveLength(3);
    expect(setelah.fase).toBe("menjawab");
  });

  it("jawaban salah premium mengantre ulang soal di akhir", () => {
    useQuizStore.getState().mulai(
      [soal("s1"), soal("s2"), soal("s3")],
      1,
      "pelajaran",
      true,
    );
    const s = useQuizStore.getState();
    s.pilihOpsi("s1-b");
    s.terimaUmpanBalik(umpan(false, 0, true));
    expect(useQuizStore.getState().fase).toBe("umpan-balik");
    useQuizStore.getState().lanjut();

    const setelah = useQuizStore.getState();
    expect(setelah.antrean).toHaveLength(4);
    expect(setelah.antrean[3].id).toBe("s1");
    expect(setelah.pernahSalah.has("s1")).toBe(true);
  });

  it("sesi selesai setelah semua soal tuntas", () => {
    for (const id of ["s1", "s2", "s3"]) {
      const s = useQuizStore.getState();
      s.pilihOpsi(`${id}-a`);
      s.terimaUmpanBalik(umpan(true));
      useQuizStore.getState().lanjut();
    }
    expect(useQuizStore.getState().fase).toBe("selesai");
  });

  it("hati habis pada jawaban salah menghentikan sesi (gratis)", () => {
    const s = useQuizStore.getState();
    s.pilihOpsi("s1-b");
    // umpan balik instan dulu (fase umpan-balik)
    s.terimaUmpanBalik(umpan(false, 0));
    expect(useQuizStore.getState().fase).toBe("umpan-balik");
    // rekonsiliasi server (gratis, salah, hati 0) → layar hati habis
    useQuizStore.getState().reconcileHati(0, false);
    expect(useQuizStore.getState().fase).toBe("hati-habis");
  });

  it("reconcileHati tidak menghentikan sesi untuk premium (hati 0)", () => {
    const s = useQuizStore.getState();
    s.pilihOpsi("s1-b");
    s.terimaUmpanBalik(umpan(false, 0));
    useQuizStore.getState().reconcileHati(0, true);
    expect(useQuizStore.getState().fase).toBe("umpan-balik");
  });

  it("premium: jawaban salah dengan hati 0 tidak menghentikan sesi", () => {
    useQuizStore
      .getState()
      .mulai([soal("s1"), soal("s2")], 1, "pelajaran", true);
    const s = useQuizStore.getState();
    s.pilihOpsi("s1-b");
    s.terimaUmpanBalik(umpan(false, 0, true));
    expect(useQuizStore.getState().fase).toBe("umpan-balik");
    expect(useQuizStore.getState().premium).toBe(true);
  });

  it("mode latihan: jawaban salah dengan 0 hati tidak menghentikan sesi", () => {
    useQuizStore.getState().mulai([soal("s1"), soal("s2")], 0, "latihan");
    const s = useQuizStore.getState();
    s.pilihOpsi("s1-b");
    s.terimaUmpanBalik(umpan(false, 0));
    expect(useQuizStore.getState().fase).toBe("umpan-balik");
  });

  it("akurasi percobaan pertama mengabaikan pengulangan", () => {
    // s1 salah (latihan agar sesi lanjut); s2, s3 benar
    useQuizStore.getState().mulai(
      [soal("s1"), soal("s2"), soal("s3")],
      1,
      "latihan",
    );
    const s = useQuizStore.getState();
    s.pilihOpsi("s1-b");
    s.terimaUmpanBalik(umpan(false, 1));
    useQuizStore.getState().lanjut();

    expect(
      hitungBenarPertama(useQuizStore.getState()),
    ).toBe(2); // 3 soal awal − 1 pernah salah
  });

  it("progres dihitung dari soal tuntas", () => {
    expect(hitungProgres(useQuizStore.getState())).toBe(0);
    const s = useQuizStore.getState();
    s.pilihOpsi("s1-a");
    s.terimaUmpanBalik(umpan(true));
    useQuizStore.getState().lanjut();
    expect(hitungProgres(useQuizStore.getState())).toBe(33);
  });

  // Regresi #82: jawaban salah mengantre ulang soal (antrean membesar). Bar
  // progres harus tetap berdasar jumlah soal awal, bukan panjang antrean —
  // sehingga mencapai 100% saat semua soal akhirnya benar.
  it("progres tetap penuh (100%) meski banyak pengulangan soal salah", () => {
    const soalAwal = ["s1", "s2", "s3", "s4", "s5"].map(soal);
    useQuizStore.getState().mulai(soalAwal, 5, "pelajaran", true);

    // Pass pertama: 4 salah, 1 benar
    const pertama = [false, false, false, false, true];
    for (const benar of pertama) {
      const s = useQuizStore.getState();
      s.pilihOpsi("x");
      s.terimaUmpanBalik(umpan(benar, 5, true));
      useQuizStore.getState().lanjut();
    }
    // Antrean sudah membesar; progres tidak boleh > 100 dan belum penuh
    expect(hitungProgres(useQuizStore.getState())).toBe(20); // 1 dari 5

    // Jawab ulang keempat soal salah dengan benar
    while (useQuizStore.getState().fase !== "selesai") {
      const s = useQuizStore.getState();
      s.pilihOpsi("x");
      s.terimaUmpanBalik(umpan(true, 5, true));
      useQuizStore.getState().lanjut();
    }

    const akhir = useQuizStore.getState();
    expect(akhir.fase).toBe("selesai");
    // Bar hijau penuh saat semua tuntas — dulu hanya ~56% (5/9)
    expect(hitungProgres(akhir)).toBe(100);
    // Akurasi percobaan pertama tetap mencerminkan 4 soal yang salah (1 dari 5)
    expect(hitungBenarPertama(akhir)).toBe(1);
  });
});
