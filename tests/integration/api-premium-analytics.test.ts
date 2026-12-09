import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { GET as analytics } from "@/app/api/v1/analytics/route";
import { GET as premium } from "@/app/api/v1/premium/route";
import { users } from "@/db/schema";
import { PAKET } from "@/lib/harga";
import { bearer, sesiUji, testDb, truncateMutableTables } from "./helpers";

const get = (url: string, token: string) =>
  new Request(`http://t${url}`, { headers: bearer(token) });

describe("premium & analitik", () => {
  let token: string;
  beforeEach(async () => {
    await truncateMutableTables(testDb());
    token = (await sesiUji(testDb())).token;
  });

  it("GET /premium mengembalikan status non-aktif dan daftar harga", async () => {
    const res = await premium(get("/api/v1/premium", token));
    expect(res.status).toBe(200);
    const { data } = await res.json();
    expect(data.aktif).toBe(false);
    expect(data.sampai).toBeNull();
    expect(data.paket.bulanan.harga).toBe(PAKET.bulanan.harga);
    expect(data.paket.tahunan.hari).toBe(365);
    expect(typeof data.diskonTahunanPersen).toBe("number");
  });

  it("GET /premium mencerminkan premium aktif", async () => {
    const sampai = new Date(Date.now() + 86_400_000);
    await testDb()
      .update(users)
      .set({ premiumUntil: sampai })
      .where(eq(users.email, "budi@cpns.test"));
    const { data } = await (await premium(get("/api/v1/premium", token))).json();
    expect(data.aktif).toBe(true);
    expect(new Date(data.sampai).getTime()).toBeCloseTo(sampai.getTime(), -3);
  });

  it("GET /analytics menolak pengguna gratis dengan 403", async () => {
    const res = await analytics(get("/api/v1/analytics", token));
    expect(res.status).toBe(403);
    expect((await res.json()).error.code).toBe("BUTUH_PREMIUM");
  });

  it("GET /analytics mengembalikan tiga bagian untuk premium", async () => {
    await testDb()
      .update(users)
      .set({ premiumUntil: new Date(Date.now() + 86_400_000) })
      .where(eq(users.email, "budi@cpns.test"));
    const res = await analytics(get("/api/v1/analytics", token));
    expect(res.status).toBe(200);
    const { data } = await res.json();
    expect(Array.isArray(data.penguasaan)).toBe(true);
    expect(Array.isArray(data.kesalahan)).toBe(true);
    expect(Array.isArray(data.tren)).toBe(true);
  });
});
