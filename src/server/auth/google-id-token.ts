import { createPublicKey, createVerify } from "node:crypto";
import { ApiError, KODE } from "@/server/api/errors";
import type { ProfilGoogle } from "@/server/services/oauth-google";

const JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const ISSUERS = new Set(["https://accounts.google.com", "accounts.google.com"]);

type Jwk = { kid: string; n: string; e: string; kty: string; alg: string };

let cache: { keys: Jwk[]; sampai: number } | null = null;

const gagal = () =>
  new ApiError(KODE.TIDAK_TERAUTENTIKASI, "Token Google tidak valid.", 401);

async function ambilJwks(): Promise<Jwk[]> {
  if (cache && cache.sampai > Date.now()) return cache.keys;
  const res = await fetch(JWKS_URL);
  if (!res.ok) throw gagal();
  const body = (await res.json()) as { keys: Jwk[] };
  // Cache 1 jam — Google merotasi kunci secara berkala, bukan tiap menit
  cache = { keys: body.keys, sampai: Date.now() + 60 * 60 * 1000 };
  return body.keys;
}

function b64url(input: string): Buffer {
  return Buffer.from(input.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

/**
 * Verifikasi ID token Google dari Sign-In native: tanda tangan (JWKS),
 * issuer, audience (GOOGLE_CLIENT_ID), dan masa berlaku.
 *
 * E2E_FAKE_GOOGLE=1 melewati Google sepenuhnya — JANGAN set di produksi.
 * Dalam mode itu `idToken` boleh berisi JSON profil agar tiap tes bisa memakai
 * akun berbeda; bila bukan JSON, dipakai E2E_FAKE_GOOGLE_PROFILE dari env.
 */
export async function verifikasiIdTokenGoogle(
  idToken: string,
): Promise<ProfilGoogle> {
  if (process.env.E2E_FAKE_GOOGLE === "1") {
    try {
      const dariToken = JSON.parse(idToken) as Partial<ProfilGoogle>;
      if (dariToken && typeof dariToken.sub === "string") {
        return dariToken as ProfilGoogle;
      }
    } catch {
      /* bukan JSON — pakai profil dari env di bawah */
    }
    return JSON.parse(
      process.env.E2E_FAKE_GOOGLE_PROFILE ?? "{}",
    ) as ProfilGoogle;
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) throw gagal();

  const bagian = idToken.split(".");
  if (bagian.length !== 3) throw gagal();

  let header: { kid?: string; alg?: string };
  let klaim: {
    iss?: string;
    aud?: string;
    exp?: number;
    sub?: string;
    email?: string;
    email_verified?: boolean;
    name?: string;
  };
  try {
    header = JSON.parse(b64url(bagian[0]).toString("utf8"));
    klaim = JSON.parse(b64url(bagian[1]).toString("utf8"));
  } catch {
    throw gagal();
  }

  if (header.alg !== "RS256" || !header.kid) throw gagal();

  const jwk = (await ambilJwks()).find((k) => k.kid === header.kid);
  if (!jwk) throw gagal();

  const kunci = createPublicKey({ key: jwk, format: "jwk" });
  const verifier = createVerify("RSA-SHA256");
  verifier.update(`${bagian[0]}.${bagian[1]}`);
  if (!verifier.verify(kunci, b64url(bagian[2]))) throw gagal();

  if (!klaim.iss || !ISSUERS.has(klaim.iss)) throw gagal();
  if (klaim.aud !== clientId) throw gagal();
  if (!klaim.exp || klaim.exp * 1000 <= Date.now()) throw gagal();
  if (!klaim.sub || !klaim.email) throw gagal();

  return {
    sub: klaim.sub,
    email: klaim.email,
    emailVerified: klaim.email_verified === true,
    name: klaim.name ?? "",
  };
}
