import { desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { bulkOrderItems, bulkOrders, users } from "@/db/schema";
import { formatRupiah } from "@/lib/harga";
import { setujuiBoronganAction, tolakBoronganAction } from "@/server/actions/admin";

export default async function AdminBoronganPage() {
  const db = getDb();

  const orders = await db
    .select({
      id: bulkOrders.id,
      amount: bulkOrders.amount,
      kodeUnik: bulkOrders.kodeUnik,
      discountPercent: bulkOrders.discountPercent,
      submittedAt: bulkOrders.submittedAt,
      buyerEmail: users.email,
    })
    .from(bulkOrders)
    .innerJoin(users, eq(bulkOrders.buyerUserId, users.id))
    .where(eq(bulkOrders.status, "pending"))
    .orderBy(desc(bulkOrders.createdAt));

  // Fetch all items for pending orders in ONE query, then group by orderId
  const orderIds = orders.map((o) => o.id);
  const allItems =
    orderIds.length > 0
      ? await db
          .select({
            orderId: bulkOrderItems.orderId,
            email: bulkOrderItems.recipientEmail,
            paket: bulkOrderItems.paket,
          })
          .from(bulkOrderItems)
          .where(inArray(bulkOrderItems.orderId, orderIds))
      : [];

  const itemsByOrder = new Map<string, { email: string; paket: string }[]>();
  for (const item of allItems) {
    const list = itemsByOrder.get(item.orderId) ?? [];
    list.push({ email: item.email, paket: item.paket });
    itemsByOrder.set(item.orderId, list);
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="mb-4 text-2xl font-black">Pesanan Borongan</h1>
      {orders.length === 0 && (
        <p className="text-duo-muted">Tidak ada pesanan menunggu.</p>
      )}
      <ul className="flex flex-col gap-3">
        {orders.map((o) => {
          const items = itemsByOrder.get(o.id) ?? [];
          return (
            <li
              key={o.id}
              className="rounded-2xl border-2 border-duo-gray p-4"
              data-testid={`borongan-${o.id}`}
            >
              <p className="font-bold">{o.buyerEmail}</p>
              <p className="text-sm text-duo-muted">
                {items.length} lisensi · diskon {o.discountPercent}% ·{" "}
                {formatRupiah(o.amount + o.kodeUnik)} (kode {o.kodeUnik}) ·{" "}
                {o.submittedAt ? "sudah klaim bayar" : "belum klaim"}
              </p>
              <p className="text-xs text-duo-muted">
                {items.map((i) => `${i.email} (${i.paket})`).join(", ")}
              </p>
              <div className="mt-2 flex gap-3">
                <form action={setujuiBoronganAction}>
                  <input type="hidden" name="id" value={o.id} />
                  <button
                    type="submit"
                    className="font-bold text-duo-green"
                    data-testid={`setujui-${o.id}`}
                  >
                    Setujui
                  </button>
                </form>
                <form action={tolakBoronganAction}>
                  <input type="hidden" name="id" value={o.id} />
                  <button
                    type="submit"
                    className="font-bold text-duo-red"
                  >
                    Tolak
                  </button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
