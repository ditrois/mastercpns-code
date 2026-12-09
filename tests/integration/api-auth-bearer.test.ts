import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { sessions, users } from "@/db/schema";
import { buatSesiApi, getBearerUser } from "@/server/api/auth";
import { loginUser, registerUser } from "@/server/services/auth";
import { testDb, truncateMutableTables } from "./helpers";

async function buatPengguna() {
  const hasil = await registerUser(testDb(), {
    email: "budi@cpns.test",
    password: "sandi-rahasia1",
    displayName: "Budi",
  });
  if (!hasil.ok) throw new Error(hasil.error);
  return hasil.user;
}

function reqDenganToken(token: string) {
  return new Request("http://t/api/v1/me", {
    headers: { authorization: `Bearer ${token}` },
  });
}

describe("bearer auth", () => {
  beforeEach(async () => {
    await truncateMutableTables(testDb());
  });

  it("token valid menyelesaikan ke pengguna yang benar", async () => {
    const user = await buatPengguna();
    const { token } = await buatSesiApi(testDb(), user.id);
    const hasil = await getBearerUser(reqDenganToken(token));
    expect(hasil?.id).toBe(user.id);
    expect(hasil?.email).toBe("budi@cpns.test");
  });

  it("sesi ditandai client 'mobile'", async () => {
    const user = await buatPengguna();
    await buatSesiApi(testDb(), user.id);
    const [sesi] = await testDb()
      .select()
      .from(sessions)
      .where(eq(sessions.userId, user.id));
    expect(sesi.client).toBe("mobile");
    expect(sesi.lastSeenAt).not.toBeNull();
  });

  it("token tidak dikenal menghasilkan null", async () => {
    expect(await getBearerUser(reqDenganToken("token-palsu"))).toBeNull();
  });

  it("tanpa header Authorization menghasilkan null", async () => {
    expect(await getBearerUser(new Request("http://t/api/v1/me"))).toBeNull();
  });

  it("token mentah tidak pernah tersimpan di basis data", async () => {
    const user = await buatPengguna();
    const { token } = await buatSesiApi(testDb(), user.id);
    const [sesi] = await testDb()
      .select()
      .from(sessions)
      .where(eq(sessions.userId, user.id));
    expect(sesi.id).not.toBe(token);
  });

  it("loginUser menolak akun yang sudah dianonimkan", async () => {
    const user = await buatPengguna();
    await testDb()
      .update(users)
      .set({ deletedAt: new Date() })
      .where(eq(users.id, user.id));
    const hasil = await loginUser(testDb(), {
      email: "budi@cpns.test",
      password: "sandi-rahasia1",
    });
    expect(hasil).toEqual({ ok: false, error: "Email atau kata sandi salah" });
  });
});
