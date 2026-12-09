import { beforeEach, describe, expect, it } from "vitest";
import { POST as logout } from "@/app/api/v1/auth/logout/route";
import { GET as me } from "@/app/api/v1/me/route";
import { bearer, sesiUji, testDb, truncateMutableTables } from "./helpers";

/**
 * API seluler hanya menyediakan masuk lewat Google — tidak ada endpoint
 * pendaftaran/masuk kata sandi. Sesi di sini dibuat lewat layanan (sesiUji)
 * agar berkas ini fokus pada /me dan logout; alur Google diuji terpisah di
 * api-auth-google.test.ts.
 */
describe("sesi bearer: /me dan logout", () => {
  beforeEach(async () => {
    await truncateMutableTables(testDb());
  });

  it("GET /me mengembalikan profil, premium, hati, xp, runtun", async () => {
    const { token } = await sesiUji(testDb());
    const res = await me(
      new Request("http://t/api/v1/me", { headers: bearer(token) }),
    );
    expect(res.status).toBe(200);
    const { data } = await res.json();
    expect(data.user.email).toBe("budi@cpns.test");
    expect(data.user.role).toBe("user");
    expect(data.premium.aktif).toBe(false);
    expect(data.hati.hati).toBe(3);
    expect(data.xp).toBe(0);
    expect(data.runtun.saatIni).toBe(0);
  });

  it("GET /me tidak pernah membocorkan hash kata sandi", async () => {
    const { token } = await sesiUji(testDb());
    const res = await me(
      new Request("http://t/api/v1/me", { headers: bearer(token) }),
    );
    const teks = JSON.stringify(await res.json());
    expect(teks.toLowerCase()).not.toContain("passwordhash");
    expect(teks).not.toContain("sandi-rahasia1");
  });

  it("GET /me menolak tanpa token dengan 401", async () => {
    const res = await me(new Request("http://t/api/v1/me"));
    expect(res.status).toBe(401);
    expect((await res.json()).error.code).toBe("TIDAK_TERAUTENTIKASI");
  });

  it("GET /me menolak token yang tidak dikenal dengan 401", async () => {
    const res = await me(
      new Request("http://t/api/v1/me", { headers: bearer("token-palsu") }),
    );
    expect(res.status).toBe(401);
  });

  it("logout mencabut token sehingga /me menjadi 401", async () => {
    const { token } = await sesiUji(testDb());
    const keluar = await logout(
      new Request("http://t/api/v1/auth/logout", {
        method: "POST",
        headers: bearer(token),
      }),
    );
    expect(keluar.status).toBe(200);

    const res = await me(
      new Request("http://t/api/v1/me", { headers: bearer(token) }),
    );
    expect(res.status).toBe(401);
  });

  it("logout menolak tanpa token dengan 401", async () => {
    const res = await logout(
      new Request("http://t/api/v1/auth/logout", { method: "POST" }),
    );
    expect(res.status).toBe(401);
  });
});
