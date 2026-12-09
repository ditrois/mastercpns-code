// Paket Premium — satu sumber kebenaran untuk harga & masa aktif
export const PAKET = {
  bulanan: { nama: "Bulanan", harga: 99_000, hari: 30 },
  tahunan: { nama: "Tahunan", harga: 499_000, hari: 365 },
} as const;

export type JenisPaket = keyof typeof PAKET;

/**
 * Harga "coret" paket tahunan = 12× harga bulanan. Dipakai sebagai acuan
 * agar penghematan berlangganan setahun terlihat jelas.
 */
export function hargaTahunanNormal(): number {
  return PAKET.bulanan.harga * 12;
}

/** Persentase penghematan paket tahunan dibanding membayar bulanan 12×. */
export function diskonTahunanPersen(): number {
  return Math.round((1 - PAKET.tahunan.harga / hargaTahunanNormal()) * 100);
}

export function formatRupiah(nominal: number): string {
  return `Rp ${nominal.toLocaleString("id-ID")}`;
}

/** Diskon borongan berdasar jumlah lisensi: >=10 → 20%, >=5 → 10%, selain itu 0%. */
export function tierDiskon(jumlah: number): 0 | 10 | 20 {
  if (jumlah >= 10) return 20;
  if (jumlah >= 5) return 10;
  return 0;
}

/** Harga satu lisensi setelah diskon borongan (dibulatkan ke rupiah terdekat). */
export function hargaDiskon(paket: JenisPaket, discountPercent: number): number {
  return Math.round(PAKET[paket].harga * (1 - discountPercent / 100));
}
