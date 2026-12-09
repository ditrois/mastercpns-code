import { describe, expect, it } from "vitest";
import { butuhLengkapiData } from "@/server/services/onboarding-gate";

describe("butuhLengkapiData", () => {
  // Akun Google-only (tanpa kata sandi) yang belum punya nomor WA → wajib onboarding.
  it("true saat akun Google-only tanpa nomor WA (null)", () =>
    expect(butuhLengkapiData({ passwordHash: null, whatsappNumber: null })).toBe(true));
  it("true saat akun Google-only dengan nomor WA kosong", () =>
    expect(butuhLengkapiData({ passwordHash: null, whatsappNumber: "  " })).toBe(true));
  it("false saat akun Google-only sudah punya nomor WA", () =>
    expect(butuhLengkapiData({ passwordHash: null, whatsappNumber: "0812" })).toBe(false));

  // Regresi: pengguna kata sandi (mis. akun lama yang menautkan Google) TIDAK
  // boleh digerbang meski nomor WA-nya null — onboarding hanya untuk akun
  // Google baru, bukan pengguna lama yang baru saja menautkan Google.
  it("false saat pengguna punya kata sandi walau nomor WA null", () =>
    expect(butuhLengkapiData({ passwordHash: "hash", whatsappNumber: null })).toBe(false));
  it("false saat pengguna punya kata sandi dan nomor WA", () =>
    expect(butuhLengkapiData({ passwordHash: "hash", whatsappNumber: "0812" })).toBe(false));
});
