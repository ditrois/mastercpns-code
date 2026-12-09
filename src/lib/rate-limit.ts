import { headers } from "next/headers";

// In-memory fallback when Upstash is not configured.
// Does NOT persist across serverless invocations — still blocks within a single
// cold-start window, which covers most brute-force patterns.
const store = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 15 * 60 * 1000; // 15 menit
const MAX_ATTEMPTS = 10;

/** Durasi jendela untuk Upstash sliding window, mis. "15 m" | "1 h". */
type Durasi = `${number} ${"s" | "m" | "h"}`;

export type OpsiRateLimit = {
  /** Maksimum percobaan dalam satu jendela (default 10) */
  max?: number;
  /** Panjang jendela dalam ms untuk penyimpanan memori (default 15 menit) */
  windowMs?: number;
  /** Panjang jendela untuk Upstash (default "15 m") */
  window?: Durasi;
};

/**
 * Pilih IP klien sebenarnya dari header request.
 * Di belakang Cloudflare, `x-forwarded-for` berisi IP edge Cloudflare, jadi
 * `cf-connecting-ip` (IP asli pengunjung yang dijamin Cloudflare) diutamakan.
 */
export function pilihIpKlien(
  get: (name: string) => string | null | undefined,
): string {
  return (
    get("cf-connecting-ip")?.trim() ||
    get("x-forwarded-for")?.split(",")[0]?.trim() ||
    get("x-real-ip")?.trim() ||
    "unknown"
  );
}

export async function cekRateLimit(
  key: string,
  opsi: OpsiRateLimit = {},
): Promise<{
  ok: boolean;
  pesanError: string | null;
  sisaMenit: number;
}> {
  // Skip rate limiting in E2E test environment
  if (process.env.E2E_TEST === "1") {
    return { ok: true, pesanError: null, sisaMenit: 0 };
  }

  const max = opsi.max ?? MAX_ATTEMPTS;
  const windowMs = opsi.windowMs ?? WINDOW_MS;
  const window = opsi.window ?? "15 m";

  // Try Upstash first if configured
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken) {
    return cekRateLimitUpstash(key, upstashUrl, upstashToken, max, window);
  }

  return cekRateLimitMemory(key, max, windowMs);
}

async function cekRateLimitUpstash(
  key: string,
  url: string,
  token: string,
  max: number,
  window: Durasi,
): Promise<{ ok: boolean; pesanError: string | null; sisaMenit: number }> {
  try {
    const { Ratelimit } = await import("@upstash/ratelimit");
    const { Redis } = await import("@upstash/redis");

    const redis = new Redis({ url, token });
    const ratelimit = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(max, window),
      prefix: "mastercpns:rl",
    });

    const { success, reset } = await ratelimit.limit(key);
    const sisaMs = reset - Date.now();
    const sisaMenit = Math.ceil(sisaMs / 60_000);

    return {
      ok: success,
      pesanError: success
        ? null
        : `Terlalu banyak percobaan. Coba lagi dalam ${sisaMenit} menit.`,
      sisaMenit,
    };
  } catch {
    // Upstash unavailable — fail open
    return { ok: true, pesanError: null, sisaMenit: 0 };
  }
}

function cekRateLimitMemory(
  key: string,
  max: number,
  windowMs: number,
): {
  ok: boolean;
  pesanError: string | null;
  sisaMenit: number;
} {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, pesanError: null, sisaMenit: 0 };
  }

  entry.count++;
  if (entry.count > max) {
    const sisaMenit = Math.ceil((entry.resetAt - now) / 60_000);
    return {
      ok: false,
      pesanError: `Terlalu banyak percobaan. Coba lagi dalam ${sisaMenit} menit.`,
      sisaMenit,
    };
  }

  return { ok: true, pesanError: null, sisaMenit: 0 };
}

export async function getRateLimitKey(prefix: string): Promise<string> {
  const hdrs = await headers();
  return `${prefix}:${pilihIpKlien((n) => hdrs.get(n))}`;
}

/**
 * Varian getRateLimitKey untuk route handler: membaca header dari objek
 * Request, bukan dari next/headers. Ini yang membuat handler bisa dipanggil
 * langsung di Vitest tanpa request scope Next.
 */
export function getRateLimitKeyFromRequest(
  prefix: string,
  req: Request,
): string {
  return `${prefix}:${pilihIpKlien((n) => req.headers.get(n))}`;
}
