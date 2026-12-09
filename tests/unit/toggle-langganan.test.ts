import { describe, expect, it, vi } from "vitest";
import { jalankanToggle } from "@/lib/toggle-langganan";

/** Promise yang bisa di-resolve manual untuk menguji urutan optimistik. */
function tertunda<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("jalankanToggle — pembaruan optimistik", () => {
  it("menghidupkan: toggle langsung ON sebelum aktifkan() selesai", async () => {
    const d = tertunda<boolean>();
    const setOptimistik = vi.fn();
    const aktifkan = vi.fn(() => d.promise);

    const p = jalankanToggle({
      subscribed: false,
      setOptimistik,
      aktifkan,
      matikan: vi.fn(),
      onError: vi.fn(),
    });

    // Sebelum aktifkan() resolve, toggle SUDAH dibalik ke ON.
    expect(setOptimistik).toHaveBeenCalledWith(true);
    expect(setOptimistik).toHaveBeenCalledTimes(1);

    d.resolve(true);
    await p;
    // Sukses: tidak ada pembalikan.
    expect(setOptimistik).toHaveBeenCalledTimes(1);
  });

  it("menghidupkan tapi izin ditolak: dikembalikan ke OFF", async () => {
    const setOptimistik = vi.fn();
    await jalankanToggle({
      subscribed: false,
      setOptimistik,
      aktifkan: async () => false, // izin ditolak
      matikan: vi.fn(),
      onError: vi.fn(),
    });
    expect(setOptimistik).toHaveBeenNthCalledWith(1, true);
    expect(setOptimistik).toHaveBeenNthCalledWith(2, false);
  });

  it("menghidupkan gagal (error): kembali ke OFF dan onError dipanggil", async () => {
    const setOptimistik = vi.fn();
    const onError = vi.fn();
    const err = new Error("VAPID kosong");
    await jalankanToggle({
      subscribed: false,
      setOptimistik,
      aktifkan: async () => {
        throw err;
      },
      matikan: vi.fn(),
      onError,
    });
    expect(setOptimistik).toHaveBeenNthCalledWith(1, true);
    expect(setOptimistik).toHaveBeenNthCalledWith(2, false); // revert ke subscribed semula
    expect(onError).toHaveBeenCalledWith(err);
  });

  it("mematikan: toggle langsung OFF sebelum matikan() selesai", async () => {
    const d = tertunda<void>();
    const setOptimistik = vi.fn();
    const matikan = vi.fn(() => d.promise);

    const p = jalankanToggle({
      subscribed: true,
      setOptimistik,
      aktifkan: vi.fn(),
      matikan,
      onError: vi.fn(),
    });

    expect(setOptimistik).toHaveBeenCalledWith(false);
    expect(setOptimistik).toHaveBeenCalledTimes(1);

    d.resolve();
    await p;
    expect(setOptimistik).toHaveBeenCalledTimes(1);
  });

  it("mematikan gagal: dikembalikan ke ON", async () => {
    const setOptimistik = vi.fn();
    const onError = vi.fn();
    await jalankanToggle({
      subscribed: true,
      setOptimistik,
      aktifkan: vi.fn(),
      matikan: async () => {
        throw new Error("gagal");
      },
      onError,
    });
    expect(setOptimistik).toHaveBeenNthCalledWith(1, false);
    expect(setOptimistik).toHaveBeenNthCalledWith(2, true); // revert ke ON
    expect(onError).toHaveBeenCalledTimes(1);
  });
});
