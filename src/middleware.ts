import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get("ref");

  // Jika ada ?ref= di URL mana saja, simpan di cookie 30 hari (first-touch)
  if (ref && /^[A-Z0-9]{6,10}$/i.test(ref)) {
    const response = NextResponse.next();
    // Hanya set bila belum ada — first-touch attribution
    if (!request.cookies.has("aff_ref")) {
      response.cookies.set("aff_ref", ref.toUpperCase(), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60, // 30 hari
        path: "/",
      });
    }
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Jalankan di semua halaman kecuali aset statis dan internal Next.js
    "/((?!_next/static|_next/image|favicon|icon-|apple-touch|manifest|sw\\.js|og-image).*)",
  ],
};
