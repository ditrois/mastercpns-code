import { describe, expect, it } from "vitest";
import { awalBulanWib, awalPekanWib, kemarinWib, tanggalWib } from "@/lib/wib";

describe("tanggal WIB", () => {
  it("pukul 18:00 UTC = 01:00 WIB hari berikutnya", () => {
    expect(tanggalWib(new Date("2026-07-03T18:00:00Z"))).toBe("2026-07-04");
  });

  it("pukul 16:59 UTC masih hari yang sama di WIB", () => {
    expect(tanggalWib(new Date("2026-07-03T16:59:59Z"))).toBe("2026-07-03");
  });

  it("tepat tengah malam WIB (17:00 UTC) masuk hari baru", () => {
    expect(tanggalWib(new Date("2026-07-03T17:00:00Z"))).toBe("2026-07-04");
  });

  it("kemarinWib mundur satu hari kalender WIB", () => {
    expect(kemarinWib(new Date("2026-07-03T18:00:00Z"))).toBe("2026-07-03");
    expect(kemarinWib(new Date("2026-07-03T10:00:00Z"))).toBe("2026-07-02");
  });
});

describe("awal bulan WIB (tanggal 1 00:00)", () => {
  it("pertengahan bulan → tanggal 1 bulan yang sama", () => {
    // 1 Juli 00:00 WIB = 30 Juni 17:00 UTC
    expect(awalBulanWib(new Date("2026-07-15T10:00:00Z")).toISOString()).toBe(
      "2026-06-30T17:00:00.000Z",
    );
  });

  it("30 Juni 23:00 UTC sudah 1 Juli di WIB → awal bulan Juli", () => {
    expect(awalBulanWib(new Date("2026-06-30T23:00:00Z")).toISOString()).toBe(
      "2026-06-30T17:00:00.000Z",
    );
  });

  it("30 Juni 10:00 UTC masih Juni di WIB → awal bulan Juni", () => {
    // 1 Juni 00:00 WIB = 31 Mei 17:00 UTC
    expect(awalBulanWib(new Date("2026-06-30T10:00:00Z")).toISOString()).toBe(
      "2026-05-31T17:00:00.000Z",
    );
  });
});

describe("awal pekan WIB (Senin 00:00)", () => {
  it("Jumat WIB → Senin pekan yang sama", () => {
    // 2026-07-03 adalah Jumat; Senin-nya 2026-06-29 00:00 WIB = 06-28 17:00 UTC
    expect(awalPekanWib(new Date("2026-07-03T10:00:00Z")).toISOString()).toBe(
      "2026-06-28T17:00:00.000Z",
    );
  });

  it("Senin 00:30 WIB tetap pekan itu", () => {
    // 2026-06-29 00:30 WIB = 06-28 17:30 UTC
    expect(awalPekanWib(new Date("2026-06-28T17:30:00Z")).toISOString()).toBe(
      "2026-06-28T17:00:00.000Z",
    );
  });

  it("Minggu 23:59 WIB masih pekan sebelumnya", () => {
    // 2026-06-28 23:59 WIB = 06-28 16:59 UTC → Senin 2026-06-22
    expect(awalPekanWib(new Date("2026-06-28T16:59:00Z")).toISOString()).toBe(
      "2026-06-21T17:00:00.000Z",
    );
  });
});
