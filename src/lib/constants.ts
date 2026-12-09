// Ketentuan resmi SKD CPNS (Seleksi Kompetensi Dasar)
export const SKD = {
  TWK: { jumlahSoal: 30, poinBenar: 5, ambangLulus: 65 },
  TIU: { jumlahSoal: 35, poinBenar: 5, ambangLulus: 80 },
  TKP: { jumlahSoal: 45, bobotMin: 1, bobotMax: 5, ambangLulus: 166 },
  totalSoal: 110,
  durasiMenit: 100,
  skorMaksimum: 550,
} as const;

export type KategoriSkd = "TWK" | "TIU" | "TKP";

/** Nama lengkap tiap kategori SKD, untuk label yang ramah pengguna. */
export const KATEGORI_NAMA: Record<KategoriSkd, string> = {
  TWK: "Tes Wawasan Kebangsaan",
  TIU: "Tes Intelegensi Umum",
  TKP: "Tes Karakteristik Pribadi",
};
