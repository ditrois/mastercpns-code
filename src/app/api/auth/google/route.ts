import { generateCodeVerifier, generateState } from "arctic";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { appUrl } from "@/lib/email";
import { googleOAuthAktif } from "@/lib/flags";
import { GOOGLE_SCOPES, googleProvider } from "@/server/auth/google";

export async function GET() {
  if (!googleOAuthAktif()) {
    return NextResponse.redirect(new URL("/masuk?error=google", appUrl()));
  }
  const state = generateState();
  const codeVerifier = generateCodeVerifier();
  const url = googleProvider().createAuthorizationURL(state, codeVerifier, GOOGLE_SCOPES);

  const store = await cookies();
  const opsi = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: 600 };
  store.set("g_state", state, opsi);
  store.set("g_verifier", codeVerifier, opsi);

  return NextResponse.redirect(url);
}
