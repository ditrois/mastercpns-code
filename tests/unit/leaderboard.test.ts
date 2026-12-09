import { describe, expect, it } from "vitest";
import {
  susunPapan,
  type BarisPeringkat,
} from "@/server/services/leaderboard";

const baris = (
  userId: string,
  xp: number,
  peringkat: number,
): BarisPeringkat => ({ userId, displayName: userId, xp, peringkat });

describe("susun papan peringkat", () => {
  it("pengguna di dalam top 20 muncul di keduanya", () => {
    const papan = susunPapan([baris("a", 100, 1), baris("b", 50, 2)], "b");
    expect(papan.top).toHaveLength(2);
    expect(papan.saya?.peringkat).toBe(2);
  });

  it("pengguna di luar top 20 hanya di baris 'saya'", () => {
    const semua = [
      ...Array.from({ length: 20 }, (_, i) =>
        baris(`u${i}`, 100 - i, i + 1),
      ),
      baris("saya", 1, 21),
    ];
    const papan = susunPapan(semua, "saya");
    expect(papan.top).toHaveLength(20);
    expect(papan.top.some((b) => b.userId === "saya")).toBe(false);
    expect(papan.saya?.peringkat).toBe(21);
  });

  it("pengguna tanpa XP pekan ini → saya null", () => {
    const papan = susunPapan([baris("a", 10, 1)], "tanpa-xp");
    expect(papan.saya).toBeNull();
  });
});
