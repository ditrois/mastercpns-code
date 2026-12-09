import { Google } from "arctic";
import { appUrl } from "@/lib/email";

export const GOOGLE_SCOPES = ["openid", "email", "profile"];

/** Klien OAuth Google (arctic). Panggil hanya bila googleOAuthAktif(). */
export function googleProvider(): Google {
  return new Google(
    process.env.GOOGLE_CLIENT_ID as string,
    process.env.GOOGLE_CLIENT_SECRET as string,
    `${appUrl()}/api/auth/google/callback`,
  );
}
