import { describe, expect, it } from "vitest";
import { tautanWa } from "@/lib/wa";

describe("tautan WhatsApp", () => {
  it("membentuk wa.me dengan pesan ter-encode", () => {
    const url = tautanWa("6281234567890", "Halo Admin! Saya sudah bayar.");
    expect(url).toBe(
      "https://wa.me/6281234567890?text=Halo%20Admin!%20Saya%20sudah%20bayar.",
    );
  });
});
