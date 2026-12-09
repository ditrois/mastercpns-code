import { randomInt } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import type { Db } from "@/db";
import { bulkOrderItems, bulkOrders, pendingPremiumGrants, users } from "@/db/schema";
import { hargaDiskon, PAKET, tierDiskon, type JenisPaket } from "@/lib/harga";
import { catatKomisi, daftarSebagaiAfiliasi, getAfiliasi } from "@/server/services/affiliate";
import { tambahMasaPremium } from "@/server/services/premium";

export type ItemInput = { recipientEmail: string; paket: JenisPaket };

export type HasilPesanan =
  | { ok: true; orderId: string; amount: number; discountPercent: number; kodeUnik: number }
  | { ok: false; error: string };

export async function buatPesananBorongan(
  db: Db,
  buyer: { id: string; email: string },
  items: ItemInput[],
): Promise<HasilPesanan> {
  const buyerEmail = buyer.email.trim().toLowerCase();

  // Normalisasi + dedup email (pertahankan baris pertama untuk tiap email).
  const terlihat = new Set<string>();
  const bersih: { email: string; paket: JenisPaket }[] = [];
  for (const it of items) {
    const email = it.recipientEmail.trim().toLowerCase();
    if (!email || !(it.paket in PAKET) || terlihat.has(email)) continue;
    terlihat.add(email);
    bersih.push({ email, paket: it.paket });
  }
  if (bersih.length === 0) return { ok: false, error: "Minimal satu penerima diperlukan" };

  const discountPercent = tierDiskon(bersih.length);
  const barisItem = bersih.map((b) => ({
    recipientEmail: b.email,
    paket: b.paket,
    amount: hargaDiskon(b.paket, discountPercent),
    isSelf: b.email === buyerEmail,
  }));
  const subtotal = bersih.reduce((s, b) => s + PAKET[b.paket].harga, 0);
  const amount = barisItem.reduce((s, b) => s + b.amount, 0);
  const kodeUnik = randomInt(100, 1000);

  // Pastikan buyer punya record afiliasi (idempoten) agar bisa menerima komisi.
  await daftarSebagaiAfiliasi(db, buyer.id);

  const [order] = await db
    .insert(bulkOrders)
    .values({ buyerUserId: buyer.id, subtotal, discountPercent, amount, kodeUnik })
    .returning();
  await db.insert(bulkOrderItems).values(barisItem.map((b) => ({ ...b, orderId: order.id })));

  return { ok: true, orderId: order.id, amount, discountPercent, kodeUnik };
}

export async function setujuiPesananBorongan(
  db: Db,
  orderId: string,
  adminId: string,
  now = new Date(),
): Promise<{ ok: boolean }> {
  // Guard status: persetujuan ganda tidak menggandakan efek.
  const diperbarui = await db
    .update(bulkOrders)
    .set({ status: "approved", verifiedAt: now, verifiedBy: adminId })
    .where(and(eq(bulkOrders.id, orderId), eq(bulkOrders.status, "pending")))
    .returning({ id: bulkOrders.id, buyerUserId: bulkOrders.buyerUserId });
  if (diperbarui.length === 0) return { ok: false };
  const { buyerUserId } = diperbarui[0];

  const items = await db
    .select()
    .from(bulkOrderItems)
    .where(eq(bulkOrderItems.orderId, orderId));

  for (const item of items) {
    const hari = PAKET[item.paket as JenisPaket].hari;
    const [penerima] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, item.recipientEmail));
    if (penerima) {
      await tambahMasaPremium(db, penerima.id, hari, now);
    } else {
      await db.insert(pendingPremiumGrants).values({
        email: item.recipientEmail,
        hari,
        orderItemId: item.id,
      });
    }
  }

  // Komisi sekali: 20% dari jumlah baris non-self.
  const dasar = items.filter((i) => !i.isSelf).reduce((s, i) => s + i.amount, 0);
  if (dasar > 0) {
    const aff = await getAfiliasi(db, buyerUserId);
    if (aff) {
      const komisi = Math.round(dasar * Number(aff.rate));
      if (komisi > 0) await catatKomisi(db, aff.id, komisi);
    }
  }

  return { ok: true };
}

export async function tolakPesananBorongan(
  db: Db,
  orderId: string,
  adminId: string,
  now = new Date(),
): Promise<{ ok: boolean }> {
  const diperbarui = await db
    .update(bulkOrders)
    .set({ status: "rejected", verifiedAt: now, verifiedBy: adminId })
    .where(and(eq(bulkOrders.id, orderId), eq(bulkOrders.status, "pending")))
    .returning({ id: bulkOrders.id });
  return { ok: diperbarui.length > 0 };
}

export async function klaimGrantTertunda(
  db: Db,
  userId: string,
  email: string,
  now = new Date(),
): Promise<number> {
  const bersih = email.trim().toLowerCase();
  const tertunda = await db
    .select()
    .from(pendingPremiumGrants)
    .where(
      and(eq(pendingPremiumGrants.email, bersih), isNull(pendingPremiumGrants.claimedAt)),
    );
  for (const g of tertunda) {
    await tambahMasaPremium(db, userId, g.hari, now);
    await db
      .update(pendingPremiumGrants)
      .set({ claimedAt: now, claimedByUserId: userId })
      .where(eq(pendingPremiumGrants.id, g.id));
  }
  return tertunda.length;
}
