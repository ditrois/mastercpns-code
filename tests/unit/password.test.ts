import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/server/auth/password";

describe("kata sandi", () => {
  it("hash lalu verifikasi berhasil", async () => {
    const hash = await hashPassword("sandi-rahasia1");
    expect(hash).toContain("$argon2");
    expect(await verifyPassword(hash, "sandi-rahasia1")).toBe(true);
  });

  it("kata sandi salah ditolak", async () => {
    const hash = await hashPassword("sandi-rahasia1");
    expect(await verifyPassword(hash, "sandi-keliru")).toBe(false);
  });

  it("hash rusak tidak melempar error", async () => {
    expect(await verifyPassword("bukan-hash", "apa saja")).toBe(false);
  });
});
