import Link from "next/link";
import { redirect } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { getDb } from "@/db";
import { bulkOrders } from "@/db/schema";
import { formatRupiah } from "@/lib/harga";
import { nomorWaAdmin, tautanWa } from "@/lib/wa";
import { getCurrentUser } from "@/server/auth/current-user";

export default async function BoronganTerimaKasihPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  const { order: orderId } = await searchParams;
  const db = getDb();
  // Tampilkan pesanan yang baru saja dibayar (via ?order=), dengan cek
  // kepemilikan; fallback ke pesanan terbaru bila param tidak ada.
  const rows = orderId
    ? await db
        .select()
        .from(bulkOrders)
        .where(and(eq(bulkOrders.id, orderId), eq(bulkOrders.buyerUserId, user.id)))
        .limit(1)
    : await db
        .select()
        .from(bulkOrders)
        .where(eq(bulkOrders.buyerUserId, user.id))
        .orderBy(desc(bulkOrders.createdAt))
        .limit(1);

  const order = rows[0];
  if (!order) redirect("/premium/borongan");

  const totalTransfer = order.amount + order.kodeUnik;
  const pesanWa =
    `Halo Admin MasterCPNS! Saya sudah membayar pesanan borongan ` +
    `(${formatRupiah(totalTransfer)}) dengan email ${user.email}. ` +
    `Kode unik: ${order.kodeUnik}. Mohon dibantu verifikasinya, terima kasih!`;

  return (
    <div
      className="mx-auto flex w-full max-w-md flex-col items-center gap-6 text-center"
      data-testid="borongan-terima-kasih"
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
        Total transfer: <strong>{formatRupiah(totalTransfer)}</strong> · Status:{" "}
        <strong className="text-duo-orange">menunggu verifikasi</strong>
      </div>

      <Link href="/belajar">
        <Button variant="secondary">Kembali Belajar</Button>
      </Link>
    </div>
  );
}
