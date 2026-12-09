import { describe, expect, it } from "vitest";
import { BATCH_UNIT, filterJalur, hitungWindow, turunkanStatus } from "@/server/services/lessons";
import type { UnitNode } from "@/server/services/lessons";

const urutan = [{ id: "p1" }, { id: "p2" }, { id: "p3" }, { id: "p4" }];

describe("derivasi status pelajaran", () => {
  it("tanpa progres: hanya pelajaran pertama terbuka", () => {
    const status = turunkanStatus(urutan, new Set());
    expect(status.get("p1")).toBe("terbuka");
    expect(status.get("p2")).toBe("terkunci");
    expect(status.get("p4")).toBe("terkunci");
  });

  it("pelajaran setelah yang selesai ikut terbuka", () => {
    const status = turunkanStatus(urutan, new Set(["p1"]));
    expect(status.get("p1")).toBe("selesai");
    expect(status.get("p2")).toBe("terbuka");
    expect(status.get("p3")).toBe("terkunci");
  });

  it("progres melompat tidak membuka pelajaran di tengah yang belum selesai", () => {
    // p2 belum selesai → hanya p2 yang terbuka meski p3 tercatat selesai
    const status = turunkanStatus(urutan, new Set(["p1", "p3"]));
    expect(status.get("p2")).toBe("terbuka");
    expect(status.get("p3")).toBe("selesai");
    expect(status.get("p4")).toBe("terkunci");
    expect(
      [...status.values()].filter((nilai) => nilai === "terbuka"),
    ).toHaveLength(1);
  });

  it("semua selesai", () => {
    const status = turunkanStatus(urutan, new Set(["p1", "p2", "p3", "p4"]));
    expect([...status.values()].every((s) => s === "selesai")).toBe(true);
  });

  it("daftar kosong aman", () => {
    expect(turunkanStatus([], new Set()).size).toBe(0);
  });
});

// ── Helpers ──────────────────────────────────────────────────────────────────

function buatUnit(n: number, allSelesai = false): UnitNode[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `u${i}`,
    slug: `unit-${i}`,
    title: `Unit ${i + 1}`,
    description: "",
    category: "TWK" as const,
    premiumGate: false,
    cooldownSampai: null,
    pelajaran: [
      {
        id: `p${i}`,
        title: `Pelajaran ${i + 1}`,
        status: allSelesai ? ("selesai" as const) : i === 0 ? ("terbuka" as const) : ("terkunci" as const),
        bestScore: allSelesai ? 100 : null,
      },
    ],
  }));
}

describe("hitungWindow", () => {
  it("BATCH_UNIT = 10", () => {
    expect(BATCH_UNIT).toBe(10);
  });

  it("kurang dari 10 unit: tampilkan semua, dari = 0", () => {
    const semua = buatUnit(6);
    const w = hitungWindow(semua);
    expect(w.units).toHaveLength(6);
    expect(w.dari).toBe(0);
    expect(w.total).toBe(6);
  });

  it("tepat 10 unit: tampilkan semua, dari = 0", () => {
    const w = hitungWindow(buatUnit(10));
    expect(w.units).toHaveLength(10);
    expect(w.dari).toBe(0);
  });

  it("tanpa dari + pengguna baru (aktif = unit 0): window mulai dari 0", () => {
    const w = hitungWindow(buatUnit(44));
    expect(w.dari).toBe(0);
    expect(w.units).toHaveLength(10);
    expect(w.units[0].id).toBe("u0");
  });

  it("unit aktif = 24 (idx 23): window di-centre sekitar indeks tersebut", () => {
    // unit 0–22 selesai, unit 23 aktif, sisanya terkunci
    const semua = buatUnit(44);
    for (let i = 0; i < 23; i++) semua[i].pelajaran[0].status = "selesai";
    semua[23].pelajaran[0].status = "terbuka";

    const w = hitungWindow(semua);
    // pivot = 23, start = max(0, 23 - 5) = 18
    expect(w.dari).toBe(18);
    expect(w.units).toHaveLength(10);
    expect(w.units[0].id).toBe("u18"); // unit 19 (1-based)
    expect(w.units[9].id).toBe("u27"); // unit 28 (1-based)
  });

  it("dari eksplisit dipakai langsung", () => {
    const w = hitungWindow(buatUnit(44), 18);
    expect(w.dari).toBe(18);
    expect(w.units[0].id).toBe("u18");
    expect(w.units).toHaveLength(10);
  });

  it("dari eksplisit melebihi total diclamped agar 10 unit tampil", () => {
    const w = hitungWindow(buatUnit(44), 40);
    // 44 - 10 = 34 adalah maksimum valid
    expect(w.dari).toBe(34);
    expect(w.units).toHaveLength(10);
    expect(w.units[9].id).toBe("u43");
  });

  it("dari = 0: tidak ada tombol atas", () => {
    const w = hitungWindow(buatUnit(44), 0);
    expect(w.dari).toBe(0);
    // Pengguna halaman: hasAbove = dari > 0 → false
    expect(w.dari > 0).toBe(false);
  });

  it("window di akhir: tidak ada tombol bawah", () => {
    const w = hitungWindow(buatUnit(44), 34);
    // dari + BATCH = 34+10=44 = total → tidak ada bawah
    expect(w.dari + BATCH_UNIT >= w.total).toBe(true);
  });

  it("muat bawah: dari += BATCH_UNIT", () => {
    const w1 = hitungWindow(buatUnit(44), 18);
    const w2 = hitungWindow(buatUnit(44), w1.dari + BATCH_UNIT);
    expect(w2.dari).toBe(28);
    expect(w2.units[0].id).toBe("u28");
  });

  it("muat atas: dari -= BATCH_UNIT, diklamped ke 0", () => {
    const w1 = hitungWindow(buatUnit(44), 18);
    const w2 = hitungWindow(buatUnit(44), Math.max(0, w1.dari - BATCH_UNIT));
    expect(w2.dari).toBe(8);
    expect(w2.units[0].id).toBe("u8");
  });

  it("muat atas dari window pertama: tetap di 0", () => {
    const w = hitungWindow(buatUnit(44), Math.max(0, 0 - BATCH_UNIT));
    expect(w.dari).toBe(0);
  });

  it("semua selesai: pivot pada unit terakhir, window di akhir", () => {
    const semua = buatUnit(44, true);
    const w = hitungWindow(semua);
    // pivot = 44-1 = 43, start = min(43-5, 34) = 34
    expect(w.dari).toBe(34);
    expect(w.units[9].id).toBe("u43");
  });

  it("daftar kosong: dari = 0, units kosong", () => {
    const w = hitungWindow([]);
    expect(w.dari).toBe(0);
    expect(w.units).toHaveLength(0);
    expect(w.total).toBe(0);
  });
});

describe("filterJalur", () => {
  const semua = [
    { ...buatUnit(1)[0], title: "Pancasila", description: "Dasar negara", category: "TWK" as const },
    { ...buatUnit(1)[0], id: "u-tiu", title: "Analogi Verbal", description: "Hubungan kata", category: "TIU" as const },
    { ...buatUnit(1)[0], id: "u-tkp", title: "Pelayanan Publik", description: "Melayani masyarakat", category: "TKP" as const },
  ];

  it("memfilter kategori", () => {
    expect(filterJalur(semua, "TIU").map((u) => u.title)).toEqual(["Analogi Verbal"]);
  });

  it("mencari judul dan deskripsi tanpa membedakan kapital", () => {
    expect(filterJalur(semua, undefined, "pancasila")).toHaveLength(1);
    expect(filterJalur(semua, undefined, "MASYARAKAT")[0].category).toBe("TKP");
  });

  it("menggabungkan kategori dan pencarian", () => {
    expect(filterJalur(semua, "TWK", "analogi")).toEqual([]);
  });
});
