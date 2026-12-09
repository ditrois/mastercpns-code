import { describe, expect, it } from "vitest";
import {
  diskonTahunanPersen,
  formatRupiah,
  hargaTahunanNormal,
  PAKET,
} from "@/lib/harga";
import { premiumAktif } from "@/server/services/premium";

const NOW = new Date("2026-07-03T10:00:00Z");

describe("status premium", () => {
  it("null → bukan premium", () => {
    expect(premiumAktif(null, NOW)).toBe(false);
  });

  it("premium_until di masa depan → premium", () => {
    expect(premiumAktif(new Date("2026-08-01T00:00:00Z"), NOW)).toBe(true);
  });

  it("premium_until lewat → bukan premium lagi", () => {
    expect(premiumAktif(new Date("2026-07-01T00:00:00Z"), NOW)).toBe(false);
  });

  it("tepat pada batas → tidak lagi premium (eksklusif)", () => {
    expect(premiumAktif(NOW, NOW)).toBe(false);
  });
});

describe("harga paket", () => {
  it("tahunan Rp 499.000 / 365 hari", () => {
    expect(PAKET.tahunan).toMatchObject({ harga: 499_000, hari: 365 });
  });

  it("bulanan Rp 99.000 / 30 hari", () => {
    expect(PAKET.bulanan).toMatchObject({ harga: 99_000, hari: 30 });
  });

  it("format rupiah Indonesia", () => {
    expect(formatRupiah(499_000)).toBe("Rp 499.000");
  });

  it("harga tahunan normal = 12× bulanan (acuan coret)", () => {
    expect(hargaTahunanNormal()).toBe(1_188_000);
  });

  it("diskon tahunan dibulatkan ke persen (≈58%)", () => {
    // 1 - 499.000 / 1.188.000 ≈ 0,58
    expect(diskonTahunanPersen()).toBe(58);
  });
});
