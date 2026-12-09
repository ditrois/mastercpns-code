/**
 * Feature flag runtime (dibaca per request di server, bukan saat build).
 * Simulasi SKD disembunyikan sementara; setel FITUR_TRYOUT=1 untuk
 * mengaktifkan kembali (e2e/CI menjalankannya dengan flag menyala).
 */
export function fiturTryoutAktif(): boolean {
  return process.env.FITUR_TRYOUT === "1";
}

/** Google OAuth aktif hanya bila kedua kredensial tersedia. */
export function googleOAuthAktif(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}
