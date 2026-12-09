"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { ubahKodeAfiliasiAction } from "@/server/actions/affiliate";

export function UbahKodeForm({ kodeSekarang }: { kodeSekarang: string }) {
  const [terbuka, setTerbuka] = useState(false);
  const [state, action, pending] = useActionState(ubahKodeAfiliasiAction, null);

  if (!terbuka) {
    return (
      <button
        onClick={() => setTerbuka(true)}
        className="text-sm font-bold text-duo-blue underline underline-offset-2"
        data-testid="ubah-kode-toggle"
      >
        Ubah kode afiliasi
      </button>
    );
  }

  return (
    <form
      action={action}
      className="flex flex-col gap-3 rounded-2xl border-2 border-duo-gray p-4 text-left"
    >
      <p className="text-sm font-black">Ubah Kode Afiliasi</p>
      <p className="text-xs text-duo-muted">
        Kode sekarang: <strong>{kodeSekarang}</strong>. Kode baru: 4–10 karakter huruf/angka.
      </p>
      <input
        name="kode"
        type="text"
        maxLength={10}
        placeholder="Mis. CPNS2025"
        className="rounded-xl border-2 border-duo-gray px-3 py-2 text-sm font-bold uppercase outline-none focus:border-duo-blue"
        data-testid="input-kode-baru"
        required
      />
      {state?.error && (
        <p className="text-sm font-bold text-duo-red" data-testid="error-ubah-kode">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p className="text-sm font-bold text-duo-green" data-testid="sukses-ubah-kode">
          Kode berhasil diubah!
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending} className="flex-1">
          {pending ? "Menyimpan…" : "Simpan"}
        </Button>
        <button
          type="button"
          onClick={() => setTerbuka(false)}
          className="flex-1 rounded-2xl border-2 border-duo-gray px-4 py-2 text-sm font-bold text-duo-muted"
        >
          Batal
        </button>
      </div>
    </form>
  );
}
