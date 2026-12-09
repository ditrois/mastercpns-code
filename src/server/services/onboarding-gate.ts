/**
 * Wajib onboarding hanya untuk akun Google-only (tanpa kata sandi) yang belum
 * mengisi nomor WhatsApp — yakni pengguna yang mendaftar via Google.
 *
 * Memakai `passwordHash === null` sebagai penanda "akun Google baru", BUKAN
 * `googleId`: pengguna kata sandi lama yang menautkan Google (googleId terisi
 * tapi passwordHash tetap ada) tidak boleh digerbang ke onboarding — mereka
 * sudah punya profil dan cukup langsung masuk.
 */
export function butuhLengkapiData(user: {
  passwordHash: string | null;
  whatsappNumber: string | null;
}): boolean {
  if (user.passwordHash !== null) return false;
  return !user.whatsappNumber || user.whatsappNumber.trim().length === 0;
}
