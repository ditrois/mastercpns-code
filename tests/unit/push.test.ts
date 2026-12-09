import { describe, expect, it } from "vitest";
import { urlBase64ToUint8Array } from "@/lib/push";

describe("urlBase64ToUint8Array", () => {
  it("mengubah base64url menjadi Uint8Array (BufferSource untuk subscribe)", () => {
    const hasil = urlBase64ToUint8Array("AQID"); // base64 dari [1,2,3]
    expect(hasil).toBeInstanceOf(Uint8Array);
    expect(Array.from(hasil)).toEqual([1, 2, 3]);
  });

  it("menangani alfabet URL-safe (- dan _) serta padding hilang", () => {
    // 0xFF 0xFE 0xFD => base64 "//79", base64url "__79" (tanpa padding)
    const hasil = urlBase64ToUint8Array("__79");
    expect(Array.from(hasil)).toEqual([255, 254, 253]);
  });

  it("round-trip byte asli lewat base64url (URL-safe + tanpa padding)", () => {
    const bytes = [4, 255, 0, 128, 64, 32, 16, 8, 253, 254];
    const b64 = btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    const hasil = urlBase64ToUint8Array(b64);
    expect(Array.from(hasil)).toEqual(bytes);
  });

  it("menghasilkan Uint8Array berbasis ArrayBuffer (BufferSource valid)", () => {
    const hasil = urlBase64ToUint8Array("AQID");
    expect(hasil.buffer).toBeInstanceOf(ArrayBuffer);
  });
});
