/**
 * Build minimum aplikasi seluler yang masih didukung. Klien lama tidak bisa
 * dipaksa diperbarui seperti deploy web, jadi gerbang ini WAJIB ada sejak
 * rilis pertama — build tanpa kode pengecekan tak bisa digerbang belakangan.
 * Naikkan hanya bersamaan dengan perubahan API yang memutus kompatibilitas.
 */
export const MIN_BUILD = {
  ios: "1.0.0",
  android: "1.0.0",
} as const;

/** -1 bila a < b, 0 bila sama, 1 bila a > b. Segmen hilang dianggap 0. */
export function bandingkanVersi(a: string, b: string): -1 | 0 | 1 {
  const pa = a.split(".").map((n) => Number.parseInt(n, 10) || 0);
  const pb = b.split(".").map((n) => Number.parseInt(n, 10) || 0);
  const panjang = Math.max(pa.length, pb.length);
  for (let i = 0; i < panjang; i++) {
    const x = pa[i] ?? 0;
    const y = pb[i] ?? 0;
    if (x < y) return -1;
    if (x > y) return 1;
  }
  return 0;
}
