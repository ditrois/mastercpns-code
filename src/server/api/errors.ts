/** Kode error stabil yang di-switch oleh klien. Jangan ubah nilainya. */
export const KODE = {
  VALIDASI_GAGAL: "VALIDASI_GAGAL",
  TIDAK_TERAUTENTIKASI: "TIDAK_TERAUTENTIKASI",
  SESI_TIDAK_VALID: "SESI_TIDAK_VALID",
  BUTUH_PREMIUM: "BUTUH_PREMIUM",
  TIDAK_DITEMUKAN: "TIDAK_DITEMUKAN",
  KONFLIK: "KONFLIK",
  HATI_HABIS: "HATI_HABIS",
  TERLALU_BANYAK_PERMINTAAN: "TERLALU_BANYAK_PERMINTAAN",
  KESALAHAN_SERVER: "KESALAHAN_SERVER",
} as const;

export type KodeError = (typeof KODE)[keyof typeof KODE];

export class ApiError extends Error {
  constructor(
    readonly code: KodeError,
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const errTidakTerautentikasi = () =>
  new ApiError(KODE.TIDAK_TERAUTENTIKASI, "Kamu belum masuk.", 401);

export const errButuhPremium = () =>
  new ApiError(KODE.BUTUH_PREMIUM, "Fitur ini khusus pengguna premium.", 403);

export const errTidakDitemukan = (apa: string) =>
  new ApiError(KODE.TIDAK_DITEMUKAN, `${apa} tidak ditemukan.`, 404);
