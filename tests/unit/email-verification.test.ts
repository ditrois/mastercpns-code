import { afterEach, describe, expect, it } from "vitest";
import { kirimEmail, verifikasiEmailAktif } from "@/lib/email";
import {
  generateVerificationToken,
  hashVerificationToken,
} from "@/server/services/email-verification";

const keyAsli = process.env.RESEND_API_KEY;
afterEach(() => {
  if (keyAsli === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = keyAsli;
});

describe("token verifikasi", () => {
  it("hash deterministik untuk token yang sama", () => {
    expect(hashVerificationToken("abc")).toBe(hashVerificationToken("abc"));
  });

  it("hash berbeda untuk token berbeda", () => {
    expect(hashVerificationToken("abc")).not.toBe(hashVerificationToken("xyz"));
  });

  it("token yang dihasilkan unik dan panjang", () => {
    const a = generateVerificationToken();
    const b = generateVerificationToken();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThan(20);
  });
});

describe("gating Resend", () => {
  it("verifikasiEmailAktif false tanpa RESEND_API_KEY", () => {
    delete process.env.RESEND_API_KEY;
    expect(verifikasiEmailAktif()).toBe(false);
  });

  it("verifikasiEmailAktif true bila key diisi", () => {
    process.env.RESEND_API_KEY = "re_dummy";
    expect(verifikasiEmailAktif()).toBe(true);
  });

  it("kirimEmail dilewati (false) tanpa key — tidak melempar", async () => {
    delete process.env.RESEND_API_KEY;
    const terkirim = await kirimEmail({
      to: "a@b.com",
      subject: "Hai",
      html: "<p>Hai</p>",
    });
    expect(terkirim).toBe(false);
  });
});
