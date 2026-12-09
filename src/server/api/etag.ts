import { createHash } from "node:crypto";

/** ETag kuat: md5 dari body terserialisasi, dikutip sesuai RFC 7232. */
export function etagOf(body: string): string {
  return `"${createHash("md5").update(body).digest("hex")}"`;
}

export function notModified(req: Request, etag: string): boolean {
  return req.headers.get("if-none-match") === etag;
}

/**
 * Menghemat bandwidth dan parsing di klien — BUKAN kerja database:
 * respons tetap dihitung penuh sebelum di-hash.
 */
export function jsonWithEtag<T>(req: Request, data: T): Response {
  const body = JSON.stringify({ ok: true, data });
  const etag = etagOf(body);
  const headers = {
    "content-type": "application/json; charset=utf-8",
    etag,
    "cache-control": "private, no-cache",
  };
  if (notModified(req, etag)) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(body, { status: 200, headers });
}
