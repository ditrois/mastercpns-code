import { getDb, type Db } from "@/db";
import {
  createSession,
  generateSessionToken,
  validateSessionToken,
  type SessionUser,
} from "@/server/auth/session";
import { errTidakTerautentikasi } from "./errors";

/** Ambil token dari `Authorization: Bearer <token>`. */
export function ambilBearerToken(req: Request): string | null {
  const header = req.headers.get("authorization");
  if (!header) return null;
  const [skema, ...sisa] = header.split(" ");
  if (skema.toLowerCase() !== "bearer") return null;
  const token = sisa.join(" ").trim();
  return token.length > 0 ? token : null;
}

/**
 * Validasi bearer lewat jalur yang SAMA dengan web (validateSessionToken):
 * satu tabel, satu masa berlaku geser, satu pencabutan.
 */
export async function getBearerUser(req: Request): Promise<SessionUser | null> {
  const token = ambilBearerToken(req);
  if (!token) return null;
  return validateSessionToken(getDb(), token);
}

export async function wajibUser(req: Request): Promise<SessionUser> {
  const user = await getBearerUser(req);
  if (!user) throw errTidakTerautentikasi();
  return user;
}

/** Buat sesi bertanda client 'mobile' dan kembalikan token mentahnya. */
export async function buatSesiApi(
  db: Db,
  userId: string,
): Promise<{ token: string; expiresAt: Date }> {
  const token = generateSessionToken();
  const sesi = await createSession(db, token, userId, "mobile");
  return { token, expiresAt: sesi.expiresAt };
}
