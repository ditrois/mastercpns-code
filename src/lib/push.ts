// Utilitas Web Push sisi klien.

/**
 * Ubah VAPID public key (base64url) menjadi Uint8Array.
 * `PushManager.subscribe` mensyaratkan `applicationServerKey` berupa BufferSource
 * di Chrome — mengirim string base64 mentah memicu InvalidAccessError. Inilah
 * penyebab "Pengingat Belajar" tidak bisa diaktifkan.
 */
export function urlBase64ToUint8Array(
  base64String: string,
): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const buffer = new ArrayBuffer(raw.length);
  const output = new Uint8Array(buffer);
  for (let i = 0; i < raw.length; i++) {
    output[i] = raw.charCodeAt(i);
  }
  return output;
}
