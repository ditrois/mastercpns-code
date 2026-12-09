import { describe, expect, it } from "vitest";
import { ApiError, KODE } from "@/server/api/errors";
import { fail, fromError, ok } from "@/server/api/respond";

describe("envelope respons API", () => {
  it("ok() membungkus data dan memakai status 200", async () => {
    const res = ok({ hati: 3 });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(await res.json()).toEqual({ ok: true, data: { hati: 3 } });
  });

  it("ok() menghormati status kustom", () => {
    expect(ok({ id: "x" }, { status: 201 }).status).toBe(201);
  });

  it("fail() membungkus kode dan pesan", async () => {
    const res = fail(KODE.HATI_HABIS, "Hati kamu habis.", 403);
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({
      ok: false,
      error: { code: "HATI_HABIS", message: "Hati kamu habis." },
    });
  });

  it("fromError() memetakan ApiError ke status dan kodenya", async () => {
    const res = fromError(new ApiError(KODE.TIDAK_DITEMUKAN, "Tidak ada.", 404));
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      ok: false,
      error: { code: "TIDAK_DITEMUKAN", message: "Tidak ada." },
    });
  });

  it("fromError() menyembunyikan detail error tak terduga", async () => {
    const res = fromError(new Error("koneksi database gagal di host rahasia"));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error.code).toBe("KESALAHAN_SERVER");
    expect(JSON.stringify(body)).not.toContain("rahasia");
  });
});
