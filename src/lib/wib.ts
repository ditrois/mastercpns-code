// Asia/Jakarta = UTC+7 tetap, tanpa DST — offset manual aman & deterministik.
const OFFSET_WIB_MS = 7 * 60 * 60 * 1000;
const HARI_MS = 24 * 60 * 60 * 1000;

/** Tanggal kalender WIB (YYYY-MM-DD) untuk suatu instan. */
export function tanggalWib(instan: Date): string {
  return new Date(instan.getTime() + OFFSET_WIB_MS).toISOString().slice(0, 10);
}

/** Tanggal WIB sehari sebelum instan. */
export function kemarinWib(instan: Date): string {
  return tanggalWib(new Date(instan.getTime() - HARI_MS));
}

/** Instan UTC saat tanggal 1 pukul 00:00 WIB bulan berjalan. */
export function awalBulanWib(instan: Date): Date {
  const wib = new Date(instan.getTime() + OFFSET_WIB_MS);
  const tanggal1 = new Date(
    Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth(), 1),
  );
  return new Date(tanggal1.getTime() - OFFSET_WIB_MS);
}

/** Instan UTC saat 00:00 WIB hari ini. */
export function hariIniWib(instan: Date): Date {
  const wib = new Date(instan.getTime() + OFFSET_WIB_MS);
  const awal = new Date(
    Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth(), wib.getUTCDate()),
  );
  return new Date(awal.getTime() - OFFSET_WIB_MS);
}

/** Instan UTC saat Senin 00:00 WIB pada pekan berjalan (reset papan peringkat). */
export function awalPekanWib(instan: Date): Date {
  const wib = new Date(instan.getTime() + OFFSET_WIB_MS);
  // getUTCDay pada "waktu WIB yang digeser": 0=Minggu..6=Sabtu; Senin = 1
  const mundur = (wib.getUTCDay() + 6) % 7;
  const senin = new Date(
    Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth(), wib.getUTCDate() - mundur),
  );
  return new Date(senin.getTime() - OFFSET_WIB_MS);
}
