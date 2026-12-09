// Nomor WA admin — konfigurasi runtime (server), placeholder saat belum diisi
export function nomorWaAdmin(): string {
  return process.env.WA_ADMIN ?? "6281234567890";
}

/** Tautan wa.me dengan pesan terisi. */
export function tautanWa(nomor: string, pesan: string): string {
  return `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;
}
