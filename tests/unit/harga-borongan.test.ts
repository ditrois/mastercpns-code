import { describe, expect, it } from "vitest";
import { hargaDiskon, tierDiskon } from "@/lib/harga";

describe("tierDiskon", () => {
  it("0% di bawah 5", () => {
    expect(tierDiskon(1)).toBe(0);
    expect(tierDiskon(4)).toBe(0);
  });
  it("10% dari 5 sampai 9", () => {
    expect(tierDiskon(5)).toBe(10);
    expect(tierDiskon(9)).toBe(10);
  });
  it("20% mulai 10", () => {
    expect(tierDiskon(10)).toBe(20);
    expect(tierDiskon(30)).toBe(20);
  });
});

describe("hargaDiskon", () => {
  it("bulanan 99.000 diskon 10% = 89.100", () => {
    expect(hargaDiskon("bulanan", 10)).toBe(89_100);
  });
  it("tahunan 499.000 diskon 20% = 399.200", () => {
    expect(hargaDiskon("tahunan", 20)).toBe(399_200);
  });
  it("diskon 0 = harga penuh", () => {
    expect(hargaDiskon("tahunan", 0)).toBe(499_000);
  });
});
