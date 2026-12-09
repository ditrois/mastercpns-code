import { describe, expect, it } from "vitest";
import { SKD } from "@/lib/constants";

describe("konstanta SKD", () => {
  it("jumlah soal per kategori berjumlah 110", () => {
    expect(
      SKD.TWK.jumlahSoal + SKD.TIU.jumlahSoal + SKD.TKP.jumlahSoal,
    ).toBe(SKD.totalSoal);
  });

  it("skor maksimum 550 sesuai bobot resmi", () => {
    const maks =
      SKD.TWK.jumlahSoal * SKD.TWK.poinBenar +
      SKD.TIU.jumlahSoal * SKD.TIU.poinBenar +
      SKD.TKP.jumlahSoal * SKD.TKP.bobotMax;
    expect(maks).toBe(SKD.skorMaksimum);
  });

  it("ambang kelulusan resmi 2024/2025", () => {
    expect(SKD.TWK.ambangLulus).toBe(65);
    expect(SKD.TIU.ambangLulus).toBe(80);
    expect(SKD.TKP.ambangLulus).toBe(166);
  });
});
