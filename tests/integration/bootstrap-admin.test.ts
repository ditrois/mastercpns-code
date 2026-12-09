import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { users } from "@/db/schema";
import { bootstrapAdmin } from "@/server/services/bootstrap-admin";
import { testDb, truncateMutableTables } from "./helpers";

async function buatPengguna(email: string) {
  const db = testDb();
  const [user] = await db
    .insert(users)
    .values({ email, passwordHash: "hash-palsu", displayName: "Boot" })
    .returning();
  return user;
}

beforeEach(async () => {
  await truncateMutableTables(testDb());
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("bootstrap admin via env ADMIN_EMAIL", () => {
  it("email cocok → diangkat admin (idempoten)", async () => {
    vi.stubEnv("ADMIN_EMAIL", "Bos@cpns.test");
    const db = testDb();
    const user = await buatPengguna("bos@cpns.test");

    expect(await bootstrapAdmin(db, "bos@cpns.test")).toBe(true);
    const [setelah] = await db
      .select()
      .from(users)
      .where(eq(users.id, user.id));
    expect(setelah.role).toBe("admin");

    // panggilan kedua tidak mengubah apa pun
    expect(await bootstrapAdmin(db, "bos@cpns.test")).toBe(false);
  });

  it("email lain tidak terpengaruh", async () => {
    vi.stubEnv("ADMIN_EMAIL", "bos@cpns.test");
    const db = testDb();
    const user = await buatPengguna("bukan@cpns.test");

    expect(await bootstrapAdmin(db, "bukan@cpns.test")).toBe(false);
    const [setelah] = await db
      .select()
      .from(users)
      .where(eq(users.id, user.id));
    expect(setelah.role).toBe("user");
  });

  it("tanpa env → tidak ada promosi", async () => {
    vi.stubEnv("ADMIN_EMAIL", "");
    const db = testDb();
    await buatPengguna("siapa@cpns.test");
    expect(await bootstrapAdmin(db, "siapa@cpns.test")).toBe(false);
  });
});
