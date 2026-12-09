import { and, desc, eq } from "drizzle-orm";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { bulkOrders } from "@/db/schema";
import { formatRupiah } from "@/lib/harga";
import { getCurrentUser } from "@/server/auth/current-user";
import { boronganSudahBayarAction } from "@/server/actions/bulk-purchase";

export default async function BoronganBayarPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  const { order: orderId } = await searchParams;

  let order;
  if (orderId) {
    // Muat order spesifik berdasarkan id — cegah buyer lihat order orang lain.
    [order] = await getDb()
      .select()
      .from(bulkOrders)
      .where(and(eq(bulkOrders.id, orderId), eq(bulkOrders.buyerUserId, user.id)))
      .limit(1);
  } else {
    // Fallback: ambil order pending terbaru (kompatibilitas mundur).
    [order] = await getDb()
      .select()
      .from(bulkOrders)
      .where(eq(bulkOrders.buyerUserId, user.id))
      .orderBy(desc(bulkOrders.createdAt))
      .limit(1);
  }

  if (!order || order.status !== "pending") redirect("/premium/borongan");

  const totalTransfer = order.amount + order.kodeUnik;
  return (
    <div className="mx-auto w-full max-w-md text-center">
      <h1 className="mb-2 text-2xl font-black">Pembayaran borongan</h1>
      <p className="mb-4 text-sm text-duo-muted">
        Transfer tepat <b>{formatRupiah(totalTransfer)}</b> (termasuk kode unik{" "}
        {order.kodeUnik}) via QRIS. Diskon {order.discountPercent}%.
      </p>
      <Image src="/qris.jpg" alt="QRIS" width={320} height={320} className="mx-auto" />
      <form action={boronganSudahBayarAction} className="mt-6">
        {/* Kirim id order agar action hanya menstamp order ini. */}
        <input type="hidden" name="orderId" value={order.id} />
        <button type="submit" className="font-bold text-duo-green" data-testid="borongan-sudah-bayar">
          Saya sudah bayar
        </button>
      </form>
    </div>
  );
}
