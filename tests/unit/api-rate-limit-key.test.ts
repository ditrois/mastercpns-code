import { describe, expect, it } from "vitest";
import { getRateLimitKeyFromRequest } from "@/lib/rate-limit";

describe("getRateLimitKeyFromRequest", () => {
  it("mengutamakan cf-connecting-ip", () => {
    const req = new Request("http://t/x", {
      headers: { "cf-connecting-ip": "1.2.3.4", "x-forwarded-for": "9.9.9.9" },
    });
    expect(getRateLimitKeyFromRequest("masuk", req)).toBe("masuk:1.2.3.4");
  });

  it("jatuh ke x-forwarded-for lalu unknown", () => {
    const xff = new Request("http://t/x", {
      headers: { "x-forwarded-for": "9.9.9.9, 8.8.8.8" },
    });
    expect(getRateLimitKeyFromRequest("masuk", xff)).toBe("masuk:9.9.9.9");
    expect(getRateLimitKeyFromRequest("masuk", new Request("http://t/x"))).toBe(
      "masuk:unknown",
    );
  });
});
