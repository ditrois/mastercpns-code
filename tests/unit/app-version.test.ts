import { describe, expect, it } from "vitest";
import { bandingkanVersi, MIN_BUILD } from "@/lib/app-version";

describe("bandingkanVersi", () => {
  it("membandingkan per segmen numerik, bukan leksikografis", () => {
    expect(bandingkanVersi("1.2.0", "1.10.0")).toBe(-1);
    expect(bandingkanVersi("1.10.0", "1.2.0")).toBe(1);
    expect(bandingkanVersi("1.2.3", "1.2.3")).toBe(0);
  });

  it("memperlakukan segmen yang hilang sebagai nol", () => {
    expect(bandingkanVersi("1.2", "1.2.0")).toBe(0);
    expect(bandingkanVersi("1.2", "1.2.1")).toBe(-1);
    expect(bandingkanVersi("2", "1.9.9")).toBe(1);
  });

  it("MIN_BUILD memuat kedua platform sebagai versi yang valid", () => {
    expect(MIN_BUILD.ios).toMatch(/^\d+\.\d+\.\d+$/);
    expect(MIN_BUILD.android).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
