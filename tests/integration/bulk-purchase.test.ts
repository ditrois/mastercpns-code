import { beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { affiliateCommissions, affiliates, bulkOrderItems, bulkOrders, pendingPremiumGrants, users } from "@/db/schema";
import { buatPesananBorongan, klaimGrantTertunda, setujuiPesananBorongan, tolakPesananBorongan } from "@/server/services/bulk-purchase";
import { premiumAktif } from "@/server/services/premium";
import { testDb, truncateMutableTables } from "./helpers";
import { registerUser } from "@/server/services/auth";

const grantsTbl = pendingPremiumGrants;

beforeEach(async () => {
  await truncateMutableTables(testDb());
});

async function buatBuyer(email = "buyer@cpns.test") {
  const [u] = await testDb()
    .insert(users)
    .values({ email, passwordHash: "h", displayName: "Buyer" })
    .returning();
  return u;
}

describe("buatPesananBorongan", () => {
  it("5 item → diskon 10%, dedup email, tandai isSelf, buat afiliasi buyer", async () => {
    const db = testDb();
    const buyer = await buatBuyer("buyer@cpns.test");
    const hasil = await buatPesananBorongan(db, { id: buyer.id, email: buyer.email }, [
      { recipientEmail: "A@cpns.test", paket: "tahunan" },
      { recipientEmail: "a@cpns.test", paket: "bulanan" }, // duplikat (dedup by lowercase, keep first)
      { recipientEmail: "b@cpns.test", paket: "tahunan" },
      { recipientEmail: "c@cpns.test", paket: "tahunan" },
      { recipientEmail: "d@cpns.test", paket: "tahunan" },
      { recipientEmail: "BUYER@cpns.test", paket: "tahunan" }, // self
    ]);
    expect(hasil.ok).toBe(true);
    if (!hasil.ok) return;
    expect(hasil.discountPercent).toBe(10); // 5 baris unik

    const items = await db.select().from(bulkOrderItems).where(eq(bulkOrderItems.orderId, hasil.orderId));
    expect(items).toHaveLength(5);
    expect(items.every((i) => i.recipientEmail === i.recipientEmail.toLowerCase())).toBe(true);
    expect(items.find((i) => i.recipientEmail === "buyer@cpns.test")?.isSelf).toBe(true);
    // tahunan diskon 10% = 449.100
    expect(items.find((i) => i.recipientEmail === "b@cpns.test")?.amount).toBe(449_100);

    const [aff] = await db.select().from(affiliates).where(eq(affiliates.userId, buyer.id));
    expect(aff).toBeTruthy();
  });

  it("menolak daftar kosong", async () => {
    const db = testDb();
    const buyer = await buatBuyer("empty@cpns.test");
    const hasil = await buatPesananBorongan(db, { id: buyer.id, email: buyer.email }, []);
    expect(hasil.ok).toBe(false);
  });
});

describe("skema borongan", () => {
  it("bisa membuat order + item + pending grant", async () => {
    const db = testDb();
    const buyer = await buatBuyer();
    const [order] = await db
      .insert(bulkOrders)
      .values({ buyerUserId: buyer.id, subtotal: 998_000, discountPercent: 10, amount: 898_200, kodeUnik: 123 })
      .returning();
    const [item] = await db
      .insert(bulkOrderItems)
      .values({ orderId: order.id, recipientEmail: "a@cpns.test", paket: "tahunan", amount: 449_100, isSelf: false })
      .returning();
    const [grant] = await db
      .insert(pendingPremiumGrants)
      .values({ email: "a@cpns.test", hari: 365, orderItemId: item.id })
      .returning();
    expect(order.status).toBe("pending");
    expect(item.isSelf).toBe(false);
    expect(grant.claimedAt).toBeNull();
  });
});

describe("setujuiPesananBorongan", () => {
  it("grant langsung utk akun ada, pending grant utk yg belum, komisi 20% non-self", async () => {
    const db = testDb();
    const buyer = await buatBuyer("buyer2@cpns.test");
    // penerima yang SUDAH punya akun:
    const [ada] = await db.insert(users).values({ email: "ada@cpns.test", passwordHash: "h", displayName: "Ada" }).returning();

    const hasil = await buatPesananBorongan(db, { id: buyer.id, email: buyer.email }, [
      { recipientEmail: "ada@cpns.test", paket: "tahunan" },   // akun ada → grant langsung
      { recipientEmail: "baru@cpns.test", paket: "tahunan" },  // belum ada → pending
      { recipientEmail: "buyer2@cpns.test", paket: "bulanan" },// self → tidak dikomisi
    ]);
    if (!hasil.ok) throw new Error("gagal buat order");

    const admin = await buatBuyer("admin2@cpns.test");
    const r = await setujuiPesananBorongan(db, hasil.orderId, admin.id);
    expect(r.ok).toBe(true);

    // akun ada → premium aktif
    const [adaAfter] = await db.select().from(users).where(eq(users.id, ada.id));
    expect(premiumAktif(adaAfter.premiumUntil)).toBe(true);

    // belum ada → pending grant tercatat
    const grants = await db.select().from(grantsTbl).where(eq(grantsTbl.email, "baru@cpns.test"));
    expect(grants).toHaveLength(1);
    expect(grants[0].hari).toBe(365);

    // komisi = 20% dari (tahunan diskon 0% karena 3 baris) non-self = 2 baris tahunan? tidak:
    // 3 baris → diskon 0. non-self = ada(tahunan 499.000) + baru(tahunan 499.000) = 998.000; self bulanan diabaikan.
    const [aff] = await db.select().from(affiliates).where(eq(affiliates.userId, buyer.id));
    const komisi = await db.select().from(affiliateCommissions).where(eq(affiliateCommissions.affiliateId, aff.id));
    expect(komisi).toHaveLength(1);
    expect(komisi[0].amount).toBe(Math.round(0.2 * 998_000)); // 199.600
  });

  it("persetujuan ganda idempoten (tidak dobel komisi/premium)", async () => {
    const db = testDb();
    const buyer = await buatBuyer("buyer3@cpns.test");
    const hasil = await buatPesananBorongan(db, { id: buyer.id, email: buyer.email }, [
      { recipientEmail: "x@cpns.test", paket: "bulanan" },
    ]);
    if (!hasil.ok) throw new Error("gagal");
    const admin = await buatBuyer("admin3@cpns.test");
    await setujuiPesananBorongan(db, hasil.orderId, admin.id);
    const kedua = await setujuiPesananBorongan(db, hasil.orderId, admin.id);
    expect(kedua.ok).toBe(false);
    const [aff] = await db.select().from(affiliates).where(eq(affiliates.userId, buyer.id));
    const komisi = await db.select().from(affiliateCommissions).where(eq(affiliateCommissions.affiliateId, aff.id));
    expect(komisi).toHaveLength(1);
  });

  it("tolak → tidak ada grant/komisi", async () => {
    const db = testDb();
    const buyer = await buatBuyer("buyer4@cpns.test");
    const hasil = await buatPesananBorongan(db, { id: buyer.id, email: buyer.email }, [
      { recipientEmail: "y@cpns.test", paket: "bulanan" },
    ]);
    if (!hasil.ok) throw new Error("gagal");
    const admin = await buatBuyer("admin4@cpns.test");
    const r = await tolakPesananBorongan(db, hasil.orderId, admin.id);
    expect(r.ok).toBe(true);
    const grants = await db.select().from(grantsTbl).where(eq(grantsTbl.email, "y@cpns.test"));
    expect(grants).toHaveLength(0);
  });
});

const usersTbl = users;

describe("klaimGrantTertunda", () => {
  it("menerapkan & menumpuk grant tertunda, lalu idempoten", async () => {
    const db = testDb();
    const [u] = await db.insert(usersTbl).values({ email: "claim@cpns.test", passwordHash: "h", displayName: "C" }).returning();
    await db.insert(grantsTbl).values([
      { email: "claim@cpns.test", hari: 30 },
      { email: "claim@cpns.test", hari: 365 },
    ]);
    const n = await klaimGrantTertunda(db, u.id, "CLAIM@cpns.test");
    expect(n).toBe(2);
    const [after] = await db.select().from(usersTbl).where(eq(usersTbl.id, u.id));
    expect(premiumAktif(after.premiumUntil)).toBe(true);

    // idempoten: klaim kedua tidak menemukan grant belum-diklaim
    const n2 = await klaimGrantTertunda(db, u.id, "claim@cpns.test");
    expect(n2).toBe(0);

    const sisa = await db.select().from(grantsTbl).where(eq(grantsTbl.email, "claim@cpns.test"));
    expect(sisa.every((g) => g.claimedAt !== null)).toBe(true);
  });
});

describe("klaim saat user baru muncul", () => {
  it("registrasi email dengan grant tertunda → premium aktif setelah klaim", async () => {
    const db = testDb();
    await db.insert(grantsTbl).values({ email: "fresh@cpns.test", hari: 365 });
    const daftar = await registerUser(db, {
      email: "fresh@cpns.test",
      password: "kata-sandi-1",
      displayName: "Fresh",
      whatsappNumber: "0812",
    });
    if (!daftar.ok) throw new Error("gagal daftar");
    const n = await klaimGrantTertunda(db, daftar.user.id, daftar.user.email);
    expect(n).toBe(1);
    const [after] = await db.select().from(usersTbl).where(eq(usersTbl.id, daftar.user.id));
    expect(premiumAktif(after.premiumUntil)).toBe(true);
  });
});
