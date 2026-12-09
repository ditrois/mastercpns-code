import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getDb } from "@/db";
import { formatRupiah, PAKET } from "@/lib/harga";
import { nomorWaAdmin, tautanWa } from "@/lib/wa";
import { getCurrentUser } from "@/server/auth/current-user";
import { pembayaranPending } from "@/server/services/payments";

export default async function TerimaKasihPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  const pending = await pembayaranPending(getDb(), user.id);
  if (!pending) redirect("/premium");

  const info = pending.paket in PAKET ? PAKET[pending.paket as keyof typeof PAKET] : PAKET.tahunan;
  const totalTransfer = pending.amount + pending.kodeUnik;
  const pesanWa =
    `Halo Admin MasterCPNS! Saya sudah membayar paket Premium ${info.nama} ` +
    `(${formatRupiah(totalTransfer)}) dengan email ${user.email}. ` +
    `Kode unik: ${pending.kodeUnik}. Mohon dibantu verifikasinya, terima kasih!`;

  return (
    <div
      className="mx-auto flex w-full max-w-md flex-col items-center gap-6 text-center"
      data-testid="terima-kasih"
    >
      <span className="text-5xl">🙏</span>
      <h1 className="text-2xl font-black">Terima kasih sudah membayar!</h1>
      <p className="text-duo-muted">
        Kami akan memverifikasi pembayaranmu dalam <strong>5 menit–1 jam</strong>.
        Premium aktif otomatis setelah terverifikasi.
      </p>
      <p className="text-duo-muted">
        Ingin lebih cepat? Hubungi admin kami di WhatsApp:
      </p>

      <a
        href={tautanWa(nomorWaAdmin(), pesanWa)}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="tombol-wa"
        className="w-full rounded-2xl bg-[#25D366] px-6 py-3 font-black uppercase tracking-wide text-white shadow-[0_4px_0_#1da851] transition active:translate-y-1 active:shadow-none"
      >
        Chat Admin via WhatsApp
      </a>

      <div className="rounded-2xl border-2 border-duo-gray p-4 text-sm text-duo-muted">
        Paket: <strong>{info.nama}</strong> · Status:{" "}
        <strong className="text-duo-orange">menunggu verifikasi</strong>
      </div>

      <Link href="/belajar">
        <Button variant="secondary">Kembali Belajar</Button>
      </Link>
    </div>
  );
}
