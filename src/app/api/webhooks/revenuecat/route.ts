import { timingSafeEqual } from "node:crypto";
import { getDb } from "@/db";
import { ok } from "@/server/api/respond";
import {
  parsePeristiwaRc,
  terapkanPeristiwaRc,
} from "@/server/services/revenuecat";

export const dynamic = "force-dynamic";

const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };

function galat(code: string, message: string, status: number): Response {
  return new Response(JSON.stringify({ ok: false, error: { code, message } }), {
    status,
    headers: JSON_HEADERS,
  });
}

function rahasiaCocok(header: string | null): boolean {
  const rahasia = process.env.REVENUECAT_WEBHOOK_SECRET;
  if (!rahasia || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(rahasia);
  // timingSafeEqual melempar bila panjang berbeda — bandingkan panjang dulu
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Webhook RevenueCat. Tidak memakai wrapper route() karena tidak berbasis
 * sesi bearer dan harus tetap membalas 200 pada duplikat agar retry berhenti.
 */
export async function POST(req: Request): Promise<Response> {
  if (!rahasiaCocok(req.headers.get("authorization"))) {
    return galat(
      "TIDAK_TERAUTENTIKASI",
      "Tanda tangan webhook tidak valid.",
      401,
    );
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return galat("VALIDASI_GAGAL", "Body bukan JSON yang valid.", 400);
  }

  const peristiwa = parsePeristiwaRc(payload);
  if (!peristiwa) {
    // 200 supaya RevenueCat berhenti mencoba ulang payload yang memang tak dikenal
    return ok({ status: "diabaikan" });
  }

  try {
    const hasil = await terapkanPeristiwaRc(getDb(), peristiwa, payload);
    return ok({ status: hasil });
  } catch (e) {
    console.error("[revenuecat] gagal menerapkan peristiwa", peristiwa.id, e);
    // 500 → RevenueCat mencoba ulang, dan insert idempoten membuatnya aman
    return galat("KESALAHAN_SERVER", "Gagal memproses peristiwa.", 500);
  }
}
