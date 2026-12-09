// Pengiriman email via Resend. Semua no-op bila RESEND_API_KEY tidak diisi —
// verifikasi email otomatis dilewati di lingkungan tanpa key (mis. produksi
// sekarang), sehingga tidak ada perubahan perilaku sampai key dipasang.

/** URL dasar aplikasi untuk menyusun tautan absolut di email. */
export function appUrl(): string {
  return process.env.APP_URL ?? "https://www.mastercpns.com";
}

/** True bila verifikasi email aktif (Resend dikonfigurasi). */
export function verifikasiEmailAktif(): boolean {
  return !!process.env.RESEND_API_KEY;
}

/** Kirim email. Mengembalikan false (dilewati) bila key tidak ada / gagal. */
export async function kirimEmail(opts: {
  to: string;
  subject: string;
  html: string;
}): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false; // dilewati — tidak ada key
  try {
    const { Resend } = await import("resend");
    const resend = new Resend(key);
    const from = process.env.EMAIL_FROM ?? "MasterCPNS <onboarding@resend.dev>";
    const { error } = await resend.emails.send({
      from,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
    });
    return !error;
  } catch {
    return false;
  }
}

/** Kirim email verifikasi dengan tautan konfirmasi. */
export async function kirimEmailVerifikasi(
  to: string,
  tautanVerifikasi: string,
): Promise<boolean> {
  return kirimEmail({
    to,
    subject: "Verifikasi email MasterCPNS kamu",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto">
        <h1 style="color:#58cc02">MasterCPNS</h1>
        <p>Terima kasih sudah mendaftar! Klik tombol di bawah untuk memverifikasi email kamu.</p>
        <p style="margin:24px 0">
          <a href="${tautanVerifikasi}"
             style="background:#58cc02;color:#fff;padding:12px 24px;border-radius:12px;text-decoration:none;font-weight:bold">
            Verifikasi Email
          </a>
        </p>
        <p style="color:#777;font-size:13px">Tautan berlaku 24 jam. Abaikan email ini jika kamu tidak mendaftar.</p>
      </div>
    `,
  });
}
