import { sql } from "drizzle-orm";
import type { Db } from "@/db";

export type PeristiwaRc = {
  id: string;
  type: string;
  appUserId: string;
  expirationAtMs: number | null;
};

/** Peristiwa yang memperpanjang akses ke tanggal kedaluwarsa dari toko. */
const MEMPERPANJANG = new Set([
  "INITIAL_PURCHASE",
  "RENEWAL",
  "UNCANCELLATION",
  "PRODUCT_CHANGE",
]);

/** Peristiwa yang mencabut akses IAP seketika. */
const MENCABUT = new Set(["EXPIRATION", "REFUND"]);

export function parsePeristiwaRc(payload: unknown): PeristiwaRc | null {
  if (typeof payload !== "object" || payload === null) return null;
  const ev = (payload as { event?: unknown }).event;
  if (typeof ev !== "object" || ev === null) return null;
  const e = ev as Record<string, unknown>;

  const id = typeof e.id === "string" ? e.id : null;
  const type = typeof e.type === "string" ? e.type : null;
  const appUserId =
    typeof e.app_user_id === "string"
      ? e.app_user_id
      : typeof e.original_app_user_id === "string"
        ? e.original_app_user_id
        : null;
  if (!id || !type || !appUserId) return null;

  return {
    id,
    type,
    appUserId,
    expirationAtMs:
      typeof e.expiration_at_ms === "number" ? e.expiration_at_ms : null,
  };
}

export type AksiRc =
  | { aksi: "set"; sampai: Date }
  | { aksi: "hapus" }
  | { aksi: "abaikan" };

/**
 * Fungsi murni: peristiwa RevenueCat → perubahan state yang diinginkan.
 * CANCELLATION dan BILLING_ISSUE sengaja tidak mengubah apa pun — akses
 * berjalan sampai tanggal terbayar, dan masa tenggang sudah tercermin di
 * expiration_at_ms.
 */
export function petakanPeristiwa(e: PeristiwaRc): AksiRc {
  if (MENCABUT.has(e.type)) return { aksi: "hapus" };
  if (MEMPERPANJANG.has(e.type)) {
    if (e.expirationAtMs === null) return { aksi: "abaikan" };
    return { aksi: "set", sampai: new Date(e.expirationAtMs) };
  }
  return { aksi: "abaikan" };
}

export type HasilTerap =
  | "diterapkan"
  | "duplikat"
  | "diabaikan"
  | "pengguna-tidak-ada";

/**
 * Simpan peristiwa (idempoten via primary key event.id), lalu terapkan.
 * RevenueCat melakukan retry agresif — insert duplikat harus tidak berefek.
 */
export async function terapkanPeristiwaRc(
  db: Db,
  e: PeristiwaRc,
  payload: unknown,
): Promise<HasilTerap> {
  const disimpan = await db.execute<{ id: string }>(sql`
    INSERT INTO revenuecat_events (id, user_id, type, payload)
    VALUES (
      ${e.id},
      (SELECT id FROM users WHERE id::text = ${e.appUserId}),
      ${e.type},
      ${JSON.stringify(payload)}::jsonb
    )
    ON CONFLICT (id) DO NOTHING
    RETURNING id
  `);
  if (!disimpan[0]) return "duplikat";

  const aksi = petakanPeristiwa(e);
  if (aksi.aksi === "abaikan") return "diabaikan";

  const nilai =
    aksi.aksi === "hapus"
      ? sql`NULL`
      : sql`${aksi.sampai.toISOString()}::timestamptz`;

  const diubah = await db.execute<{ id: string }>(sql`
    UPDATE users SET iap_premium_until = ${nilai}
    WHERE id::text = ${e.appUserId}
    RETURNING id
  `);
  return diubah[0] ? "diterapkan" : "pengguna-tidak-ada";
}
