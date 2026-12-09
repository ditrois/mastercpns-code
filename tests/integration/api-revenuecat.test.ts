import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as webhook } from "@/app/api/webhooks/revenuecat/route";
import { revenuecatEvents, users } from "@/db/schema";
import { registerUser } from "@/server/services/auth";
import { getStatusPremium, tambahMasaPremium } from "@/server/services/premium";
import { testDb, truncateMutableTables } from "./helpers";

const RAHASIA = "rahasia-webhook-uji";
const DEPAN = Date.now() + 30 * 86_400_000;

function reqWebhook(event: Record<string, unknown>, auth = RAHASIA) {
  return new Request("http://t/api/webhooks/revenuecat", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: auth },
    body: JSON.stringify({ event }),
  });
}

async function buatPengguna() {
  const hasil = await registerUser(testDb(), {
    email: "budi@cpns.test",
    password: "sandi-rahasia1",
    displayName: "Budi",
  });
  if (!hasil.ok) throw new Error(hasil.error);
  return hasil.user;
}

describe("webhook RevenueCat", () => {
  beforeEach(async () => {
    await truncateMutableTables(testDb());
    await testDb().execute("TRUNCATE TABLE revenuecat_events");
    vi.stubEnv("REVENUECAT_WEBHOOK_SECRET", RAHASIA);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("INITIAL_PURCHASE mengaktifkan premium", async () => {
    const user = await buatPengguna();
    const res = await webhook(
      reqWebhook({
        id: "evt-1",
        type: "INITIAL_PURCHASE",
        app_user_id: user.id,
        expiration_at_ms: DEPAN,
      }),
    );
    expect(res.status).toBe(200);
    expect((await res.json()).data.status).toBe("diterapkan");
    expect((await getStatusPremium(testDb(), user.id)).premium).toBe(true);
  });

  it("peristiwa dengan id sama diproses sekali (idempoten)", async () => {
    const user = await buatPengguna();
    const ev = {
      id: "evt-dup",
      type: "INITIAL_PURCHASE",
      app_user_id: user.id,
      expiration_at_ms: DEPAN,
    };
    expect((await (await webhook(reqWebhook(ev))).json()).data.status).toBe(
      "diterapkan",
    );
    expect((await (await webhook(reqWebhook(ev))).json()).data.status).toBe(
      "duplikat",
    );

    const baris = await testDb()
      .select()
      .from(revenuecatEvents)
      .where(eq(revenuecatEvents.id, "evt-dup"));
    expect(baris.length).toBe(1);
  });

  it("REFUND mencabut IAP tetapi mempertahankan hari QRIS", async () => {
    const user = await buatPengguna();
    await tambahMasaPremium(testDb(), user.id, 30);
    await webhook(
      reqWebhook({
        id: "evt-buy",
        type: "INITIAL_PURCHASE",
        app_user_id: user.id,
        expiration_at_ms: DEPAN,
      }),
    );
    await webhook(
      reqWebhook({
        id: "evt-refund",
        type: "REFUND",
        app_user_id: user.id,
        expiration_at_ms: DEPAN,
      }),
    );

    const [u] = await testDb().select().from(users).where(eq(users.id, user.id));
    expect(u.iapPremiumUntil).toBeNull();
    expect(u.premiumUntil).not.toBeNull();
    // Hari QRIS masih berlaku → tetap premium
    expect((await getStatusPremium(testDb(), user.id)).premium).toBe(true);
  });

  it("EXPIRATION tanpa hari QRIS membuat premium non-aktif", async () => {
    const user = await buatPengguna();
    await webhook(
      reqWebhook({
        id: "evt-buy2",
        type: "INITIAL_PURCHASE",
        app_user_id: user.id,
        expiration_at_ms: DEPAN,
      }),
    );
    await webhook(
      reqWebhook({
        id: "evt-exp",
        type: "EXPIRATION",
        app_user_id: user.id,
        expiration_at_ms: DEPAN,
      }),
    );
    expect((await getStatusPremium(testDb(), user.id)).premium).toBe(false);
  });

  it("CANCELLATION tidak mengubah akses", async () => {
    const user = await buatPengguna();
    await webhook(
      reqWebhook({
        id: "evt-buy3",
        type: "INITIAL_PURCHASE",
        app_user_id: user.id,
        expiration_at_ms: DEPAN,
      }),
    );
    const res = await webhook(
      reqWebhook({
        id: "evt-cancel",
        type: "CANCELLATION",
        app_user_id: user.id,
        expiration_at_ms: DEPAN,
      }),
    );
    expect((await res.json()).data.status).toBe("diabaikan");
    expect((await getStatusPremium(testDb(), user.id)).premium).toBe(true);
  });

  it("tanda tangan salah ditolak dengan 401 dan tidak menyimpan apa pun", async () => {
    const user = await buatPengguna();
    const res = await webhook(
      reqWebhook(
        {
          id: "evt-x",
          type: "INITIAL_PURCHASE",
          app_user_id: user.id,
          expiration_at_ms: DEPAN,
        },
        "rahasia-salah",
      ),
    );
    expect(res.status).toBe(401);
    expect((await testDb().select().from(revenuecatEvents)).length).toBe(0);
  });

  it("app_user_id tak dikenal dilaporkan tanpa error", async () => {
    const res = await webhook(
      reqWebhook({
        id: "evt-hantu",
        type: "INITIAL_PURCHASE",
        app_user_id: "99999999-9999-4999-8999-999999999999",
        expiration_at_ms: DEPAN,
      }),
    );
    expect(res.status).toBe(200);
    expect((await res.json()).data.status).toBe("pengguna-tidak-ada");
  });
});
