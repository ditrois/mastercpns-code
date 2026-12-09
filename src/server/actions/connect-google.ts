"use server";

import { cookies } from "next/headers";

export async function tutupNudgeGoogleAction(): Promise<void> {
  const store = await cookies();
  store.set("google_nudge_dismissed", "1", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 180 * 24 * 60 * 60,
  });
}
