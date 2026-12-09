import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cekRateLimit, pilihIpKlien } from "@/lib/rate-limit";

/** Bangun getter header dari objek sederhana. */
function getter(h: Record<string, string | null | undefined>) {
  return (name: string) => h[name];
}

describe("pilihIpKlien", () => {
  it("mengutamakan cf-connecting-ip di belakang Cloudflare", () => {
    const ip = pilihIpKlien(
      getter({
        "cf-connecting-ip": "203.0.113.7",
        // XFF berisi IP edge Cloudflare + klien — tidak boleh dipakai
        "x-forwarded-for": "203.0.113.7, 172.71.0.1",
        "x-real-ip": "172.71.0.1",
      }),
    );
    expect(ip).toBe("203.0.113.7");
  });

  it("jatuh ke x-forwarded-for (hop pertama) bila tak ada cf-connecting-ip", () => {
    const ip = pilihIpKlien(
      getter({ "x-forwarded-for": "198.51.100.5, 10.0.0.1" }),
    );
    expect(ip).toBe("198.51.100.5");
  });

  it("jatuh ke x-real-ip bila hanya itu yang ada", () => {
    const ip = pilihIpKlien(getter({ "x-real-ip": "198.51.100.9" }));
    expect(ip).toBe("198.51.100.9");
  });

  it("mengembalikan 'unknown' bila tak ada header IP", () => {
    expect(pilihIpKlien(getter({}))).toBe("unknown");
  });

  it("mengabaikan cf-connecting-ip kosong lalu memakai x-forwarded-for", () => {
    const ip = pilihIpKlien(
      getter({ "cf-connecting-ip": "  ", "x-forwarded-for": "198.51.100.1" }),
    );
    expect(ip).toBe("198.51.100.1");
  });
});

describe("cekRateLimit (opsi max)", () => {
  const e2eAsli = process.env.E2E_TEST;
  beforeEach(() => {
    delete process.env.E2E_TEST; // aktifkan limiter (default dilewati saat E2E)
  });
  afterEach(() => {
    if (e2eAsli === undefined) delete process.env.E2E_TEST;
    else process.env.E2E_TEST = e2eAsli;
  });

  it("memblokir setelah melewati max, dengan pesan error", async () => {
    const key = `uji-${Math.random().toString(36).slice(2)}`;
    const opsi = { max: 2, windowMs: 60_000, window: "1 m" as const };

    expect((await cekRateLimit(key, opsi)).ok).toBe(true); // ke-1
    expect((await cekRateLimit(key, opsi)).ok).toBe(true); // ke-2
    const ketiga = await cekRateLimit(key, opsi); // ke-3 → blokir
    expect(ketiga.ok).toBe(false);
    expect(ketiga.pesanError).toMatch(/Terlalu banyak/);
  });

  it("kunci berbeda dihitung terpisah", async () => {
    const a = `uji-${Math.random().toString(36).slice(2)}`;
    const b = `uji-${Math.random().toString(36).slice(2)}`;
    const opsi = { max: 1, windowMs: 60_000, window: "1 m" as const };
    expect((await cekRateLimit(a, opsi)).ok).toBe(true);
    expect((await cekRateLimit(a, opsi)).ok).toBe(false);
    // kunci b masih segar
    expect((await cekRateLimit(b, opsi)).ok).toBe(true);
  });

  it("dilewati saat E2E_TEST=1", async () => {
    process.env.E2E_TEST = "1";
    const key = `uji-${Math.random().toString(36).slice(2)}`;
    const opsi = { max: 1, windowMs: 60_000, window: "1 m" as const };
    expect((await cekRateLimit(key, opsi)).ok).toBe(true);
    expect((await cekRateLimit(key, opsi)).ok).toBe(true); // tetap ok
  });
});
