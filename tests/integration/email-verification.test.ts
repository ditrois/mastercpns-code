import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { emailVerificationTokens, users } from "@/db/schema";
import {
  buatTokenVerifikasi,
  hashVerificationToken,
  verifikasiEmailDenganToken,
} from "@/server/services/email-verification";
import { testDb, truncateMutableTables } from "./helpers";

async function buatPengguna() {
  const db = testDb();
  const [user] = await db
    .insert(users)
    .values({
      email: `verif-${Math.random().toString(36).slice(2)}@cpns.test`,
      passwordHash: "hash-palsu",
      displayName: "Calon",
    })
    .returning();
  return user;
}

beforeEach(async () => {
  await truncateMutableTables(testDb());
});

describe("verifikasi email", () => {
  it("token valid menandai email terverifikasi dan menghapus token", async () => {
    const db = testDb();
    const u = await buatPengguna();
    const token = await buatTokenVerifikasi(db, u.id);

    const hasil = await verifikasiEmailDenganToken(db, token);
    expect(hasil.ok).toBe(true);

    const [setelah] = await db
      .select({ emailVerifiedAt: users.emailVerifiedAt })
      .from(users)
      .where(eq(users.id, u.id));
    expect(setelah.emailVerifiedAt).not.toBeNull();

    // token sekali pakai — sudah dihapus
    const sisa = await db
      .select()
      .from(emailVerificationTokens)
      .where(eq(emailVerificationTokens.id, hashVerificationToken(token)));
    expect(sisa).toHaveLength(0);
  });

  it("token kedaluwarsa ditolak dan tidak memverifikasi", async () => {
    const db = testDb();
    const u = await buatPengguna();
    const kemarin = new Date(Date.now() - 25 * 60 * 60 * 1000);
    // buat token seolah dibuat 25 jam lalu (TTL 24 jam)
    const token = await buatTokenVerifikasi(db, u.id, kemarin);

    const hasil = await verifikasiEmailDenganToken(db, token);
    expect(hasil.ok).toBe(false);

    const [setelah] = await db
      .select({ emailVerifiedAt: users.emailVerifiedAt })
      .from(users)
      .where(eq(users.id, u.id));
    expect(setelah.emailVerifiedAt).toBeNull();
  });

  it("token tidak dikenal ditolak", async () => {
    const hasil = await verifikasiEmailDenganToken(testDb(), "token-ngawur");
    expect(hasil.ok).toBe(false);
  });

  it("membuat token baru mengganti token lama pengguna", async () => {
    const db = testDb();
    const u = await buatPengguna();
    const lama = await buatTokenVerifikasi(db, u.id);
    const baru = await buatTokenVerifikasi(db, u.id);

    // token lama sudah tidak berlaku, token baru berlaku
    expect((await verifikasiEmailDenganToken(db, lama)).ok).toBe(false);
    expect((await verifikasiEmailDenganToken(db, baru)).ok).toBe(true);
  });
});
