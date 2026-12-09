import { describe, expect, it } from "vitest";
import {
  detikMenujuRegen,
  HATI_MAKS,
  hitungHatiEfektif,
  REGEN_DETIK,
} from "@/server/services/hearts";

const t = (iso: string) => new Date(iso);

describe("aturan hati pengguna gratis", () => {
  it("maksimal 3 hati, regen 1 jam", () => {
    expect(HATI_MAKS).toBe(3);
    expect(REGEN_DETIK).toBe(3600);
  });
});

describe("regen hati (+1 per jam, maks 3)", () => {
  it("belum 1 jam: tidak ada regen", () => {
    expect(
      hitungHatiEfektif(0, t("2026-07-03T10:00:00Z"), t("2026-07-03T10:59:59Z")),
    ).toBe(0);
  });

  it("tepat 1 jam: +1", () => {
    expect(
      hitungHatiEfektif(0, t("2026-07-03T10:00:00Z"), t("2026-07-03T11:00:00Z")),
    ).toBe(1);
  });

  it("2 jam: +2", () => {
    expect(
      hitungHatiEfektif(0, t("2026-07-03T10:00:00Z"), t("2026-07-03T12:00:00Z")),
    ).toBe(2);
  });

  it("regen tidak melebihi 3 (cap)", () => {
    expect(
      hitungHatiEfektif(0, t("2026-07-03T00:00:00Z"), t("2026-07-03T12:00:00Z")),
    ).toBe(3);
    expect(
      hitungHatiEfektif(3, t("2026-07-03T00:00:00Z"), t("2026-07-03T12:00:00Z")),
    ).toBe(3);
  });

  it("hati 1 setelah 2 jam → 3 (cap)", () => {
    expect(
      hitungHatiEfektif(1, t("2026-07-03T10:00:00Z"), t("2026-07-03T12:00:00Z")),
    ).toBe(3);
  });

  it("anchor di masa depan tidak mengurangi hati", () => {
    expect(
      hitungHatiEfektif(2, t("2026-07-03T12:00:00Z"), t("2026-07-03T10:00:00Z")),
    ).toBe(2);
  });
});

describe("hitung mundur regen", () => {
  it("penuh (3) → null", () => {
    expect(
      detikMenujuRegen(3, t("2026-07-03T10:00:00Z"), t("2026-07-03T10:10:00Z")),
    ).toBeNull();
  });

  it("1 hati tapi belum 2 jam → butuh regen lagi, bukan null", () => {
    // 1 hati sudah cukup (bukan 0), tapi masih di bawah maks 3
    expect(
      detikMenujuRegen(1, t("2026-07-03T10:00:00Z"), t("2026-07-03T10:10:00Z")),
    ).not.toBeNull();
  });

  it("20 menit berlalu, 0 hati → 40 menit tersisa", () => {
    expect(
      detikMenujuRegen(0, t("2026-07-03T10:00:00Z"), t("2026-07-03T10:20:00Z")),
    ).toBe(40 * 60);
  });

  it("tepat penuh setelah regen → null", () => {
    // 0 hati, 3 jam berlalu → efektif = 3 = HATI_MAKS → null
    expect(
      detikMenujuRegen(0, t("2026-07-03T10:00:00Z"), t("2026-07-03T13:00:00Z")),
    ).toBeNull();
  });
});
