import { cache } from "react";
import { getDb } from "@/db";
import { getSessionCookie } from "./cookies";
import { validateSessionToken, type SessionUser } from "./session";

// cache() — satu kali validasi per request meski dipanggil di banyak komponen
export const getCurrentUser = cache(
  async (): Promise<SessionUser | null> => {
    const token = await getSessionCookie();
    if (!token) return null;
    return validateSessionToken(getDb(), token);
  },
);
