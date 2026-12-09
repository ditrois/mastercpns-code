import { describe, expect, it } from "vitest";
import {
  parsePeristiwaRc,
  petakanPeristiwa,
} from "@/server/services/revenuecat";

const dasar = {
  id: "evt-1",
  type: "INITIAL_PURCHASE",
  appUserId: "11111111-1111-4111-8111-111111111111",
  expirationAtMs: 1_800_000_000_000,
};

describe("petakanPeristiwa", () => {
  it.each(["INITIAL_PURCHASE", "RENEWAL", "UNCANCELLATION", "PRODUCT_CHANGE"])(
    "%s menyetel tanggal kedaluwarsa dari toko",
    (type) => {
      const hasil = petakanPeristiwa({ ...dasar, type });
      expect(hasil).toEqual({ aksi: "set", sampai: new Date(1_800_000_000_000) });
    },
  );

  it.each(["EXPIRATION", "REFUND"])("%s mencabut akses IAP", (type) => {
    expect(petakanPeristiwa({ ...dasar, type })).toEqual({ aksi: "hapus" });
  });

  it.each(["CANCELLATION", "BILLING_ISSUE"])(
    "%s tidak mengubah apa pun — akses berjalan sampai tanggal terbayar",
    (type) => {
      expect(petakanPeristiwa({ ...dasar, type })).toEqual({ aksi: "abaikan" });
    },
  );

  it("TRANSFER diabaikan di sisi pemetaan (ditangani saat penerapan)", () => {
    expect(petakanPeristiwa({ ...dasar, type: "TRANSFER" })).toEqual({
      aksi: "abaikan",
    });
  });

  it("tipe tak dikenal diabaikan, bukan error", () => {
    expect(petakanPeristiwa({ ...dasar, type: "SESUATU_BARU" })).toEqual({
      aksi: "abaikan",
    });
  });

  it("peristiwa 'set' tanpa expiration diabaikan", () => {
    expect(
      petakanPeristiwa({ ...dasar, type: "RENEWAL", expirationAtMs: null }),
    ).toEqual({ aksi: "abaikan" });
  });
});

describe("parsePeristiwaRc", () => {
  it("mengambil field dari bentuk webhook RevenueCat", () => {
    const hasil = parsePeristiwaRc({
      event: {
        id: "evt-9",
        type: "RENEWAL",
        app_user_id: "11111111-1111-4111-8111-111111111111",
        expiration_at_ms: 1_800_000_000_000,
      },
    });
    expect(hasil).toEqual({
      id: "evt-9",
      type: "RENEWAL",
      appUserId: "11111111-1111-4111-8111-111111111111",
      expirationAtMs: 1_800_000_000_000,
    });
  });

  it("memakai original_app_user_id bila app_user_id tak ada", () => {
    const hasil = parsePeristiwaRc({
      event: {
        id: "evt-9",
        type: "RENEWAL",
        original_app_user_id: "22222222-2222-4222-8222-222222222222",
        expiration_at_ms: null,
      },
    });
    expect(hasil?.appUserId).toBe("22222222-2222-4222-8222-222222222222");
  });

  it("null untuk payload yang tidak berbentuk peristiwa", () => {
    expect(parsePeristiwaRc({})).toBeNull();
    expect(parsePeristiwaRc({ event: { type: "RENEWAL" } })).toBeNull();
    expect(parsePeristiwaRc("bukan objek")).toBeNull();
  });
});
