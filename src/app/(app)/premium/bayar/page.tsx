import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getDb } from "@/db";
import { formatRupiah, PAKET, type JenisPaket } from "@/lib/harga";
import { getCurrentUser } from "@/server/auth/current-user";
import { sayaSudahBayarAction } from "@/server/actions/payments";
import { buatPembayaran } from "@/server/services/payments";
import { getStatusPremium } from "@/server/services/premium";

export default async function BayarPage({
  searchParams,
}: {
  searchParams: Promise<{ paket?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  const { paket: paketParam } = await searchParams;
  // Validasi paket dari query; default tahunan bila tidak dikenal.
  const paket: JenisPaket = paketParam === "bulanan" ? "bulanan" : "tahunan";

  const db = getDb();
  const status = await getStatusPremium(db, user.id);
  if (status.premium) redirect("/premium");

  // Buat atau ambil pembayaran pending — idempoten, aman dipanggil saat load
  const { pembayaran, baru } = await buatPembayaran(db, user.id, paket);

  // Kalau pembayaran lama sudah disubmit (user sudah klik "saya sudah bayar"), redirect ke terima-kasih
  if (!baru && pembayaran.submittedAt) redirect("/premium/terima-kasih");
  const totalTransfer = pembayaran.amount + pembayaran.kodeUnik;
  // Tampilkan info paket dari pembayaran (bukan query) agar konsisten dgn yang pending.
  const info = PAKET[pembayaran.paket as JenisPaket] ?? PAKET.tahunan;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-6 text-center">
      <h1 className="text-2xl font-black">Bayar MasterCPNS Premium</h1>

      <div className="w-full rounded-2xl border-2 border-duo-yellow bg-duo-yellow/10 p-4 text-center">
        <p className="text-sm text-duo-muted">Transfer tepat sebesar</p>
        <p className="text-3xl font-black text-duo-text" data-testid="total-transfer">
          {formatRupiah(totalTransfer)}
        </p>
        <p className="mt-1 text-xs text-duo-muted">
          {formatRupiah(pembayaran.amount)} + kode unik{" "}
          <strong className="text-duo-text">{pembayaran.kodeUnik}</strong>
        </p>
      </div>

      <p className="text-sm text-duo-muted">
        Nominal unik ini membantu admin memverifikasi pembayaranmu lebih cepat.
        Pindai QRIS di bawah lalu masukkan nominal persis di atas.
      </p>

      <div className="flex flex-col items-center gap-2">
        <Image
          src="/qris.jpg"
          alt="Kode QRIS pembayaran MasterCPNS"
          width={360}
          height={511}
          className="rounded-2xl border-2 border-duo-gray"
          priority
          data-testid="gambar-qris"
        />
        <a
          href="/qris.jpg"
          download="QRIS-MasterCPNS.jpg"
          className="text-sm font-bold text-duo-blue underline"
        >
          ⬇ Unduh gambar QRIS
        </a>
      </div>

      <ol className="list-inside list-decimal text-left text-sm text-duo-muted">
        <li>Buka aplikasi bank / e-wallet (GoPay, OVO, DANA, dll.)</li>
        <li>Pindai kode QRIS di atas</li>
        <li>Masukkan nominal <strong>{formatRupiah(totalTransfer)}</strong> persis</li>
        <li>Tekan tombol di bawah setelah pembayaran berhasil</li>
      </ol>

      <div className="rounded-2xl border-2 border-duo-gray p-3 text-sm text-duo-muted">
        Paket: <strong>{info.nama}</strong>
      </div>

      <form action={sayaSudahBayarAction} className="w-full">
        <Button type="submit" className="w-full" data-testid="saya-sudah-bayar">
          Saya sudah bayar
        </Button>
      </form>

      <Link href="/premium" className="text-sm font-bold text-duo-blue">
        ← Kembali ke pilihan paket
      </Link>
    </div>
  );
}
