import { describe, expect, it } from "vitest";
import { ambilBearerToken } from "@/server/api/auth";

describe("ambilBearerToken", () => {
  it("mengambil token dari header Bearer", () => {
    const req = new Request("http://t/x", {
      headers: { authorization: "Bearer abc123" },
    });
    expect(ambilBearerToken(req)).toBe("abc123");
  });

  it("skema tidak peka huruf besar-kecil", () => {
    const req = new Request("http://t/x", {
      headers: { authorization: "bearer abc123" },
    });
    expect(ambilBearerToken(req)).toBe("abc123");
  });

  it("null saat header hilang, kosong, atau skema salah", () => {
    expect(ambilBearerToken(new Request("http://t/x"))).toBeNull();
    for (const authorization of ["Bearer", "Bearer   ", "Basic abc", "abc"]) {
      const req = new Request("http://t/x", { headers: { authorization } });
      expect(ambilBearerToken(req)).toBeNull();
    }
  });
});
