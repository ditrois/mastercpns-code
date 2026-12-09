import { ApiError, KODE } from "./errors";

const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };

export function ok<T>(data: T, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify({ ok: true, data }), {
    status: init.status ?? 200,
    headers: { ...JSON_HEADERS, ...(init.headers ?? {}) },
  });
}

export function fail(code: string, message: string, status: number): Response {
  return new Response(JSON.stringify({ ok: false, error: { code, message } }), {
    status,
    headers: JSON_HEADERS,
  });
}

/**
 * Error tak terduga TIDAK pernah membocorkan pesan aslinya ke klien —
 * pesan internal bisa memuat host/kredensial. Sentry tetap menerima aslinya.
 */
export function fromError(e: unknown): Response {
  if (e instanceof ApiError) return fail(e.code, e.message, e.status);
  console.error("[api] kesalahan tak tertangani", e);
  return fail(
    KODE.KESALAHAN_SERVER,
    "Terjadi kesalahan di server. Coba lagi nanti.",
    500,
  );
}
