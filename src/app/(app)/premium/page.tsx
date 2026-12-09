import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { IconBarChart, IconHeart, IconHourglass, IconPremium, IconSnowflake, IconTarget } from "@/components/icons";
import { getDb } from "@/db";
import {
  diskonTahunanPersen,
  formatRupiah,
  hargaTahunanNormal,
  PAKET,
} from "@/lib/harga";
import { getCurrentUser } from "@/server/auth/current-user";
import { batalkanPembayaranAction } from "@/server/actions/payments";
import { pembayaranPending } from "@/server/services/payments";
import { getStatusPremium } from "@/server/services/premium";

const BENEFIT = [
  { ikon: <IconHeart className="h-5 w-5 shrink-0 text-duo-red" />, teks: "Hati tanpa batas — belajar tanpa menunggu" },
  { ikon: <IconBarChart className="h-5 w-5 shrink-0 text-duo-blue" />, teks: "Analitik belajar: penguasaan topik, peta kesalahan, tren XP" },
  { ikon: <IconSnowflake className="h-5 w-5 shrink-0 text-duo-blue" />, teks: "Streak freeze otomatis 1×/pekan — runtun aman saat bolong sehari" },
  { ikon: <IconTarget className="h-5 w-5 shrink-0 text-duo-green" />, teks: "Dukung pengembangan MasterCPNS" },
];

export default async function PremiumPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  const db = getDb();
  const [status, pending] = await Promise.all([
    getStatusPremium(db, user.id),
    pembayaranPending(db, user.id),
  ]);

  if (status.premium && status.sampai) {
    return (
      <div
        className="flex flex-col items-center gap-4 py-16 text-center"
        data-testid="sudah-premium"
      >
        <IconPremium className="h-16 w-16 text-duo-yellow" />
        <h1 className="text-3xl font-black">Kamu Premium!</h1>
        <p className="text-duo-muted">
          Aktif sampai{" "}
          <strong>
            {status.sampai.toLocaleDateString("id-ID", { dateStyle: "long" })}
          </strong>
          . Nikmati hati tanpa batas!
        </p>
        <Link href="/belajar">
          <Button>Lanjut Belajar</Button>
        </Link>
      </div>
    );
  }

  if (pending) {
    return (
      <div
        className="flex flex-col items-center gap-4 py-16 text-center"
        data-testid="menunggu-verifikasi"
      >
        <IconHourglass className="h-16 w-16 text-duo-muted" />
        <h1 className="text-2xl font-black">Pembayaran sedang diverifikasi</h1>
        <p className="max-w-sm text-duo-muted">
          Kami memeriksa pembayaranmu dalam 5 menit–1 jam. Premium aktif otomatis
          setelah terverifikasi.
        </p>
        <Link href="/premium/terima-kasih">
          <Button variant="secondary">Lihat Detail</Button>
        </Link>
        <form action={batalkanPembayaranAction}>
          <button
            type="submit"
            className="text-sm text-duo-muted underline underline-offset-2 hover:text-duo-text"
          >
            Batalkan & bayar ulang
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-8">
      <div className="text-center">
        <h1 className="text-3xl font-black">MasterCPNS Premium</h1>
        <p className="mt-2 text-duo-muted">
          Pengguna gratis punya 3 hati (pulih 1 jam sekali). Dengan Premium,
          hatimu tak terbatas.
        </p>
      </div>

      <ul className="flex flex-col gap-2 text-left font-semibold">
        {BENEFIT.map((b) => (
          <li key={b.teks} className="flex items-center gap-2">{b.ikon}{b.teks}</li>
        ))}
      </ul>

      <div className="flex w-full flex-col items-stretch gap-4 sm:flex-row sm:justify-center">
        {/* Paket utama: Tahunan — hemat vs bayar bulanan 12× */}
        <div
          data-testid="paket-tahunan"
          className="relative flex flex-1 flex-col items-center gap-3 rounded-3xl border-2 border-duo-yellow p-8 sm:max-w-sm"
        >
          <span className="absolute -top-3 rounded-full bg-duo-yellow px-3 py-1 text-xs font-black uppercase text-white">
            Paling Hemat · {diskonTahunanPersen()}% off
          </span>
          <h2 className="text-xl font-black">{PAKET.tahunan.nama}</h2>
          <p
            className="text-sm font-bold text-duo-muted line-through"
            data-testid="harga-coret-tahunan"
          >
            {formatRupiah(hargaTahunanNormal())}
          </p>
          <p className="text-4xl font-black">{formatRupiah(PAKET.tahunan.harga)}</p>
          <p className="text-xs font-bold uppercase text-duo-muted">
            per 365 hari · ≈ {formatRupiah(Math.round(PAKET.tahunan.harga / 12))}/bln
          </p>
          <Link href="/premium/bayar?paket=tahunan" className="w-full">
            <Button className="w-full" variant="primary">
              Berlangganan Sekarang
            </Button>
          </Link>
        </div>

        {/* Paket Bulanan */}
        <div
          data-testid="paket-bulanan"
          className="flex flex-1 flex-col items-center gap-3 rounded-3xl border-2 border-duo-gray p-8 sm:max-w-sm"
        >
          <h2 className="text-xl font-black">{PAKET.bulanan.nama}</h2>
          <p className="text-4xl font-black">{formatRupiah(PAKET.bulanan.harga)}</p>
          <p className="text-xs font-bold uppercase text-duo-muted">
            per 30 hari
          </p>
          <Link href="/premium/bayar?paket=bulanan" className="w-full">
            <Button className="w-full" variant="secondary">
              Pilih Bulanan
            </Button>
          </Link>
        </div>
      </div>

      <p className="text-center text-xs text-duo-muted">
        Pembayaran via QRIS dengan verifikasi manual 5 menit–1 jam.
      </p>

      <Link href="/premium/borongan" className="mt-4 block text-sm font-bold text-duo-blue" data-testid="link-borongan">
        Beli untuk banyak orang / grup →
      </Link>
    </div>
  );
}
