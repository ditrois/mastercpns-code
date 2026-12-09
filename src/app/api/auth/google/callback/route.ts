import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/db";
import { ambilProfilGoogle } from "@/server/auth/google-profile";
import { setSessionCookie } from "@/server/auth/cookies";
import { createSession, generateSessionToken } from "@/server/auth/session";
import { bootstrapAdmin } from "@/server/services/bootstrap-admin";
import { tautkanAtauBuatPenggunaGoogle } from "@/server/services/oauth-google";
import { klaimGrantTertunda } from "@/server/services/bulk-purchase";

function balikError(req: NextRequest, kode: string) {
  return NextResponse.redirect(new URL(`/masuk?error=${kode}`, req.url));
}

export async function GET(req: NextRequest) {
  try {
    const store = await cookies();
    const code = req.nextUrl.searchParams.get("code");
    const state = req.nextUrl.searchParams.get("state");
    const stateCookie = store.get("g_state")?.value;
    const verifier = store.get("g_verifier")?.value;
    store.delete("g_state");
    store.delete("g_verifier");

    if (!code || !state || !stateCookie || !verifier || state !== stateCookie) {
      return balikError(req, "google");
    }

    let profil;
    try {
      profil = await ambilProfilGoogle(code, verifier);
    } catch {
      return balikError(req, "google");
    }

    const db = getDb();
    const refCode = store.get("aff_ref")?.value || undefined;
    const hasil = await tautkanAtauBuatPenggunaGoogle(db, profil, refCode);
    if (!hasil.ok) return balikError(req, hasil.error);

    store.delete("aff_ref");
    await bootstrapAdmin(db, profil.email.trim().toLowerCase());

    const token = generateSessionToken();
    const sesi = await createSession(db, token, hasil.userId);
    await setSessionCookie(token, sesi.expiresAt);
    await klaimGrantTertunda(db, hasil.userId, profil.email);

    // User baru → lengkapi nomor WhatsApp dulu (Task 6). Lama → langsung belajar.
    const tujuan = hasil.baru ? "/lengkapi-data" : "/belajar";
    return NextResponse.redirect(new URL(tujuan, req.url));
  } catch {
    return balikError(req, "google");
  }
}
