import { afterEach, describe, expect, it } from "vitest";
import { googleOAuthAktif } from "@/lib/flags";

const asli = { id: process.env.GOOGLE_CLIENT_ID, secret: process.env.GOOGLE_CLIENT_SECRET };
afterEach(() => {
  process.env.GOOGLE_CLIENT_ID = asli.id;
  process.env.GOOGLE_CLIENT_SECRET = asli.secret;
});

describe("googleOAuthAktif", () => {
  it("false bila salah satu env kosong", () => {
    delete process.env.GOOGLE_CLIENT_ID;
    process.env.GOOGLE_CLIENT_SECRET = "x";
    expect(googleOAuthAktif()).toBe(false);
  });
  it("true bila kedua env terisi", () => {
    process.env.GOOGLE_CLIENT_ID = "id";
    process.env.GOOGLE_CLIENT_SECRET = "secret";
    expect(googleOAuthAktif()).toBe(true);
  });
});
