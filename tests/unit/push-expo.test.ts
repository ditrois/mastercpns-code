import { describe, expect, it } from "vitest";
import { tokenExpoValid } from "@/server/services/push-expo";

describe("tokenExpoValid", () => {
  it("menerima kedua bentuk token Expo", () => {
    expect(tokenExpoValid("ExponentPushToken[abc123XYZ]")).toBe(true);
    expect(tokenExpoValid("ExpoPushToken[abc123XYZ]")).toBe(true);
  });

  it("menolak bentuk lain", () => {
    for (const t of [
      "",
      "abc123",
      "ExponentPushToken[]",
      "ExponentPushToken abc",
      "fcm:token-android",
      "ExponentPushToken[abc] ",
    ]) {
      expect(tokenExpoValid(t)).toBe(false);
    }
  });
});
