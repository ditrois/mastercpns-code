import type { ZodType } from "zod";
import { cekRateLimit, getRateLimitKeyFromRequest } from "@/lib/rate-limit";
import type { SessionUser } from "@/server/auth/session";
import { wajibUser } from "./auth";
import { ApiError, KODE } from "./errors";
import { fromError } from "./respond";

export type Ctx = {
  req: Request;
  user: SessionUser | null;
  body: unknown;
  params: Record<string, string>;
  query: URLSearchParams;
};

type Durasi = `${number} ${"s" | "m" | "h"}`;

export type RouteOpts = {
  /** true → wajib bearer valid; ctx.user dijamin non-null */
  auth?: boolean;
  /** Zod schema untuk body JSON; hasilnya ada di ctx.body */
  schema?: ZodType;
  limit?: { prefix: string; max: number; windowMs: number; window: Durasi };
  handler: (c: Ctx) => Promise<Response>;
};

/**
 * Pembungkus route handler: rate limit → auth → parse Zod → handler,
 * dengan pemetaan error terpusat. Handler TIDAK BOLEH memakai next/headers —
 * semua berasal dari objek Request agar bisa dites langsung di Vitest.
 */
export function route(opts: RouteOpts) {
  return async function handle(
    req: Request,
    ctx?: { params?: Promise<Record<string, string>> },
  ): Promise<Response> {
    try {
      if (opts.limit) {
        const key = getRateLimitKeyFromRequest(opts.limit.prefix, req);
        const rl = await cekRateLimit(key, {
          max: opts.limit.max,
          windowMs: opts.limit.windowMs,
          window: opts.limit.window,
        });
        if (!rl.ok) {
          return new Response(
            JSON.stringify({
              ok: false,
              error: {
                code: KODE.TERLALU_BANYAK_PERMINTAAN,
                message: rl.pesanError,
              },
            }),
            {
              status: 429,
              headers: {
                "content-type": "application/json; charset=utf-8",
                "retry-after": String(Math.max(1, rl.sisaMenit) * 60),
              },
            },
          );
        }
      }

      const user = opts.auth ? await wajibUser(req) : null;

      let body: unknown = undefined;
      if (opts.schema) {
        let mentah: unknown;
        try {
          mentah = await req.json();
        } catch {
          throw new ApiError(
            KODE.VALIDASI_GAGAL,
            "Body permintaan bukan JSON yang valid.",
            400,
          );
        }
        const hasil = opts.schema.safeParse(mentah);
        if (!hasil.success) {
          throw new ApiError(
            KODE.VALIDASI_GAGAL,
            hasil.error.issues[0].message,
            400,
          );
        }
        body = hasil.data;
      }

      return await opts.handler({
        req,
        user,
        body,
        params: (await ctx?.params) ?? {},
        query: new URL(req.url).searchParams,
      });
    } catch (e) {
      return fromError(e);
    }
  };
}

/** Ambil user yang dijamin ada saat opts.auth === true. */
export function userDari(c: Ctx): SessionUser {
  if (!c.user) {
    throw new ApiError(KODE.TIDAK_TERAUTENTIKASI, "Kamu belum masuk.", 401);
  }
  return c.user;
}
