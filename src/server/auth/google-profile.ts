import { decodeIdToken } from "arctic";
import { googleProvider } from "@/server/auth/google";
import type { ProfilGoogle } from "@/server/services/oauth-google";

/**
 * Tukar authorization code → profil Google. Di test/e2e, E2E_FAKE_GOOGLE=1
 * melewati Google dan memakai E2E_FAKE_GOOGLE_PROFILE (JSON). JANGAN set di prod.
 */
export async function ambilProfilGoogle(
  code: string,
  codeVerifier: string,
): Promise<ProfilGoogle> {
  if (process.env.E2E_FAKE_GOOGLE === "1") {
    return JSON.parse(process.env.E2E_FAKE_GOOGLE_PROFILE ?? "{}") as ProfilGoogle;
  }
  const tokens = await googleProvider().validateAuthorizationCode(code, codeVerifier);
  const claims = decodeIdToken(tokens.idToken()) as {
    sub: string;
    email: string;
    email_verified: boolean;
    name?: string;
  };
  return {
    sub: claims.sub,
    email: claims.email,
    emailVerified: claims.email_verified,
    name: claims.name ?? "",
  };
}
