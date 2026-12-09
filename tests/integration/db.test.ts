import { beforeEach, describe, expect, it } from "vitest";
import { users } from "@/db/schema";
import { testDb, truncateMutableTables } from "./helpers";

describe("basis data (roundtrip)", () => {
  beforeEach(async () => {
    await truncateMutableTables(testDb());
  });

  it("bisa menyimpan dan membaca pengguna", async () => {
    const db = testDb();
    const [dibuat] = await db
      .insert(users)
      .values({
        email: "tester@cpns.test",
        passwordHash: "hash-palsu",
        displayName: "Tester",
      })
      .returning();

    expect(dibuat.id).toBeTruthy();

    const semua = await db.select().from(users);
    expect(semua).toHaveLength(1);
    expect(semua[0].email).toBe("tester@cpns.test");
  });

  it("menolak email duplikat", async () => {
    const db = testDb();
    const data = {
      email: "dobel@cpns.test",
      passwordHash: "hash-palsu",
      displayName: "Dobel",
    };
    await db.insert(users).values(data);
    await expect(db.insert(users).values(data)).rejects.toThrow();
  });
});
