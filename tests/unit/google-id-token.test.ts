import { afterEach, describe, expect, it, vi } from "vitest";
import { verifikasiIdTokenGoogle } from "@/server/auth/google-id-token";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("verifikasiIdTokenGoogle", () => {
  it("memakai profil palsu saat E2E_FAKE_GOOGLE=1", async () => {
    vi.stubEnv("E2E_FAKE_GOOGLE", "1");
    vi.stubEnv(
      "E2E_FAKE_GOOGLE_PROFILE",
      JSON.stringify({
        sub: "google-123",
        email: "budi@cpns.test",
        emailVerified: true,
        name: "Budi",
      }),
    );
    const profil = await verifikasiIdTokenGoogle("token-apa-saja");
    expect(profil.sub).toBe("google-123");
    expect(profil.email).toBe("budi@cpns.test");
  });

  it("menolak token yang bukan JWT dengan ApiError 401", async () => {
    vi.stubEnv("E2E_FAKE_GOOGLE", "");
    vi.stubEnv("GOOGLE_CLIENT_ID", "klien-uji");
    await expect(verifikasiIdTokenGoogle("bukan-jwt")).rejects.toMatchObject({
      status: 401,
      code: "TIDAK_TERAUTENTIKASI",
    });
  });

  it("menolak saat GOOGLE_CLIENT_ID belum disetel", async () => {
    vi.stubEnv("E2E_FAKE_GOOGLE", "");
    vi.stubEnv("GOOGLE_CLIENT_ID", "");
    await expect(verifikasiIdTokenGoogle("a.b.c")).rejects.toMatchObject({
      status: 401,
    });
  });
});
