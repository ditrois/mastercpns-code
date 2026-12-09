import { beforeEach, describe, expect, it } from "vitest";
import { GET as hearts } from "@/app/api/v1/hearts/route";
import { GET as lesson } from "@/app/api/v1/learn/lessons/[lessonId]/route";
import { GET as paths } from "@/app/api/v1/learn/paths/route";
import { GET as leaderboard } from "@/app/api/v1/leaderboard/route";
import { GET as stats } from "@/app/api/v1/stats/route";
import { sesiUji, testDb, truncateMutableTables } from "./helpers";

function get(url: string, token?: string, etag?: string) {
  return new Request(`http://t${url}`, {
    headers: {
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(etag ? { "if-none-match": etag } : {}),
    },
  });
}

describe("route baca pembelajaran", () => {
  let token: string;
  beforeEach(async () => {
    await truncateMutableTables(testDb());
    token = (await sesiUji(testDb())).token;
  });

  it("GET /learn/paths mengembalikan unit TWK dengan metadata window", async () => {
    const res = await paths(get("/api/v1/learn/paths?kategori=TWK", token));
    expect(res.status).toBe(200);
    const { data } = await res.json();
    expect(Array.isArray(data.units)).toBe(true);
    expect(data.units.length).toBeGreaterThan(0);
    expect(data.batch).toBe(10);
    expect(data.dari).toBe(0);
    expect(typeof data.total).toBe("number");
  });

  it("GET /learn/paths default ke TWK saat kategori tidak diberikan", async () => {
    const res = await paths(get("/api/v1/learn/paths", token));
    const { data } = await res.json();
    expect(data.units[0].category).toBe("TWK");
  });

  it("GET /learn/paths menolak kategori tidak valid dengan 400", async () => {
    const res = await paths(get("/api/v1/learn/paths?kategori=XYZ", token));
    expect(res.status).toBe(400);
  });

  it("GET /learn/paths mengembalikan 304 saat ETag cocok", async () => {
    const pertama = await paths(get("/api/v1/learn/paths?kategori=TWK", token));
    const etag = pertama.headers.get("etag")!;
    expect(etag).toBeTruthy();
    const kedua = await paths(
      get("/api/v1/learn/paths?kategori=TWK", token, etag),
    );
    expect(kedua.status).toBe(304);
    expect(await kedua.text()).toBe("");
  });

  it("GET /learn/paths menolak tanpa token dengan 401", async () => {
    expect((await paths(get("/api/v1/learn/paths"))).status).toBe(401);
  });

  it("GET /learn/lessons/:id mengembalikan soal dengan kunci (sama seperti web)", async () => {
    const daftar = await paths(get("/api/v1/learn/paths?kategori=TWK", token));
    const { data } = await daftar.json();
    const lessonId = data.units[0].pelajaran[0].id;

    const res = await lesson(get(`/api/v1/learn/lessons/${lessonId}`, token), {
      params: Promise.resolve({ lessonId }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.soal.length).toBeGreaterThan(0);
    // Kunci memang dikirim: klien menilai secara lokal untuk umpan balik instan
    const opsi = body.data.soal[0].options;
    expect(
      opsi.some((o: { isCorrect: boolean | null }) => o.isCorrect === true),
    ).toBe(true);
  });

  it("GET /learn/lessons/:id mengembalikan 404 untuk id tak dikenal", async () => {
    const id = "00000000-0000-4000-8000-000000000000";
    const res = await lesson(get(`/api/v1/learn/lessons/${id}`, token), {
      params: Promise.resolve({ lessonId: id }),
    });
    expect(res.status).toBe(404);
    expect((await res.json()).error.code).toBe("TIDAK_DITEMUKAN");
  });

  it("GET /hearts mengembalikan 3 hati untuk pengguna gratis baru", async () => {
    const res = await hearts(get("/api/v1/hearts", token));
    const { data } = await res.json();
    expect(data.premium).toBe(false);
    expect(data.hati).toBe(3);
    expect(data.detikMenujuRegen).toBeNull();
  });

  it("GET /leaderboard mengembalikan papan dan jenis", async () => {
    const res = await leaderboard(
      get("/api/v1/leaderboard?jenis=bulanan", token),
    );
    expect(res.status).toBe(200);
    const { data } = await res.json();
    expect(["bulanan", "sepanjang-masa"]).toContain(data.jenis);
    expect(Array.isArray(data.papan.top)).toBe(true);
  });

  it("GET /stats mengembalikan statistik tanpa riwayat tryout", async () => {
    const res = await stats(get("/api/v1/stats", token));
    const { data } = await res.json();
    expect(data.displayName).toBe("Budi");
    expect(data.totalXp).toBe(0);
    expect(data.pelajaranSelesai).toBe(0);
    expect(data).not.toHaveProperty("riwayat");
  });
});
