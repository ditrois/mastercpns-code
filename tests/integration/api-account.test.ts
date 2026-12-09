import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { GET as ekspor } from "@/app/api/v1/me/export/route";
import { POST as onboarding } from "@/app/api/v1/me/onboarding/route";
import {
  DELETE as hapusAkunRoute,
  GET as me,
  PATCH as patchMe,
} from "@/app/api/v1/me/route";
import { payments, sessions, users } from "@/db/schema";
import { PAKET } from "@/lib/harga";
import { buatPembayaran } from "@/server/services/payments";
import { bearer, sesiUji, testDb, truncateMutableTables } from "./helpers";

const daftar = () => sesiUji(testDb());
const auth = bearer;

describe("route akun", () => {
  beforeEach(async () => {
    await truncateMutableTables(testDb());
  });

  it("PATCH /me memperbarui nama tampilan", async () => {
    const { token } = await daftar();
    const res = await patchMe(
      new Request("http://t/api/v1/me", {
        method: "PATCH",
        headers: { ...auth(token), "content-type": "application/json" },
        body: JSON.stringify({ displayName: "Budi Santoso" }),
      }),
    );
    expect(res.status).toBe(200);
    expect((await res.json()).data.user.displayName).toBe("Budi Santoso");
  });

  it("PATCH /me menolak nama terlalu pendek dengan 400", async () => {
    const { token } = await daftar();
    const res = await patchMe(
      new Request("http://t/api/v1/me", {
        method: "PATCH",
        headers: { ...auth(token), "content-type": "application/json" },
        body: JSON.stringify({ displayName: "ab" }),
      }),
    );
    expect(res.status).toBe(400);
  });

  it("POST /me/onboarding menyimpan nomor WhatsApp", async () => {
    const { token, userId } = await daftar();
    await testDb()
      .update(users)
      .set({ whatsappNumber: null })
      .where(eq(users.id, userId));
    const res = await onboarding(
      new Request("http://t/api/v1/me/onboarding", {
        method: "POST",
        headers: { ...auth(token), "content-type": "application/json" },
        body: JSON.stringify({ whatsappNumber: "628999888777" }),
      }),
    );
    expect(res.status).toBe(200);
    expect((await res.json()).data.butuhLengkapiData).toBe(false);
    const [u] = await testDb().select().from(users).where(eq(users.id, userId));
    expect(u.whatsappNumber).toBe("628999888777");
  });

  it("GET /me/export mengembalikan data milik pengguna sendiri", async () => {
    const { token } = await daftar();
    const res = await ekspor(
      new Request("http://t/api/v1/me/export", { headers: auth(token) }),
    );
    expect(res.status).toBe(200);
    const { data } = await res.json();
    expect(data.profil.email).toBe("budi@cpns.test");
    expect(Array.isArray(data.progresPelajaran)).toBe(true);
    expect(Array.isArray(data.xpEvents)).toBe(true);
    expect(JSON.stringify(data)).not.toContain("passwordHash");
  });

  it("DELETE /me menganonimkan dan mencabut sesi", async () => {
    const { token, userId } = await daftar();
    const res = await hapusAkunRoute(
      new Request("http://t/api/v1/me", {
        method: "DELETE",
        headers: auth(token),
      }),
    );
    expect(res.status).toBe(200);

    const [u] = await testDb().select().from(users).where(eq(users.id, userId));
    expect(u.deletedAt).not.toBeNull();
    expect(u.displayName).toBe("Pengguna terhapus");
    expect(u.whatsappNumber).toBeNull();
    expect(u.email).toMatch(/^deleted\+.+@invalid$/);

    const sesi = await testDb()
      .select()
      .from(sessions)
      .where(eq(sessions.userId, userId));
    expect(sesi.length).toBe(0);

    const setelah = await me(
      new Request("http://t/api/v1/me", { headers: auth(token) }),
    );
    expect(setelah.status).toBe(401);
  });

  it("DELETE /me mempertahankan catatan pembayaran", async () => {
    const { token, userId } = await daftar();
    await buatPembayaran(testDb(), userId, "bulanan");
    await hapusAkunRoute(
      new Request("http://t/api/v1/me", {
        method: "DELETE",
        headers: auth(token),
      }),
    );
    const baris = await testDb()
      .select()
      .from(payments)
      .where(eq(payments.userId, userId));
    expect(baris.length).toBe(1);
    expect(baris[0].amount).toBe(PAKET.bulanan.harga);
  });
});
