import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as google } from "@/app/api/v1/auth/google/route";
import { users } from "@/db/schema";
import { registerUser } from "@/server/services/auth";
import { butuhLengkapiData } from "@/server/services/onboarding-gate";
import { testDb, truncateMutableTables } from "./helpers";

function reqGoogle(body: unknown) {
  return new Request("http://t/api/v1/auth/google", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

function pakaiProfilPalsu(profil: Record<string, unknown>) {
  vi.stubEnv("E2E_FAKE_GOOGLE", "1");
  vi.stubEnv("E2E_FAKE_GOOGLE_PROFILE", JSON.stringify(profil));
}

const PROFIL = {
  sub: "google-abc",
  email: "budi@cpns.test",
  emailVerified: true,
  name: "Budi",
};

describe("POST /api/v1/auth/google", () => {
  beforeEach(async () => {
    await truncateMutableTables(testDb());
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("membuat pengguna baru dan menandainya baru:true (201)", async () => {
    pakaiProfilPalsu(PROFIL);
    const res = await google(reqGoogle({ idToken: "palsu" }));
    expect(res.status).toBe(201);
    const { data } = await res.json();
    expect(data.baru).toBe(true);
    expect(data.user.email).toBe("budi@cpns.test");
    expect(typeof data.token).toBe("string");
  });

  it("menautkan ke akun kata sandi yang sudah ada (200, baru:false)", async () => {
    const dibuat = await registerUser(testDb(), {
      email: "budi@cpns.test",
      password: "sandi-rahasia1",
      displayName: "Budi",
    });
    if (!dibuat.ok) throw new Error(dibuat.error);

    pakaiProfilPalsu(PROFIL);
    const res = await google(reqGoogle({ idToken: "palsu" }));
    expect(res.status).toBe(200);
    const { data } = await res.json();
    expect(data.baru).toBe(false);
    expect(data.user.id).toBe(dibuat.user.id);

    const [u] = await testDb()
      .select()
      .from(users)
      .where(eq(users.id, dibuat.user.id));
    expect(u.googleId).toBe("google-abc");
  });

  it("menolak email Google yang belum terverifikasi dengan 401", async () => {
    pakaiProfilPalsu({ ...PROFIL, emailVerified: false });
    const res = await google(reqGoogle({ idToken: "palsu" }));
    expect(res.status).toBe(401);
  });

  it("menolak body tanpa idToken dengan 400", async () => {
    pakaiProfilPalsu(PROFIL);
    expect((await google(reqGoogle({}))).status).toBe(400);
  });

  it("mode palsu menerima profil per-permintaan lewat idToken", async () => {
    // Seam khusus tes: memungkinkan tiap tes e2e memakai akun berbeda tanpa
    // mengubah env server. Hanya aktif saat E2E_FAKE_GOOGLE=1.
    pakaiProfilPalsu(PROFIL);
    const res = await google(
      reqGoogle({
        idToken: JSON.stringify({
          sub: "google-lain",
          email: "siti@cpns.test",
          emailVerified: true,
          name: "Siti",
        }),
      }),
    );
    expect(res.status).toBe(201);
    const { data } = await res.json();
    expect(data.user.email).toBe("siti@cpns.test");
    expect(data.user.displayName).toBe("Siti");
  });

  it("pengguna Google baru masih perlu melengkapi data (tanpa WhatsApp)", async () => {
    pakaiProfilPalsu(PROFIL);
    const res = await google(reqGoogle({ idToken: "palsu" }));
    const { data } = await res.json();

    const [u] = await testDb()
      .select()
      .from(users)
      .where(eq(users.id, data.user.id));
    expect(u.passwordHash).toBeNull();
    expect(u.whatsappNumber).toBeNull();
    expect(butuhLengkapiData(u)).toBe(true);
    // Email Google terverifikasi → tidak ada keadaan "belum terverifikasi"
    expect(u.emailVerifiedAt).not.toBeNull();
  });
});
