"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  ubahKataSandiPenggunaAction,
  type HasilUbahSandi,
} from "@/server/actions/admin";

const awal: HasilUbahSandi = null;

export function UbahSandiForm({
  userId,
  nama,
}: {
  userId: string;
  nama: string;
}) {
  const [buka, setBuka] = useState(false);
  const [state, aksi, pending] = useActionState(
    ubahKataSandiPenggunaAction,
    awal,
  );

  if (!buka) {
    return (
      <Button
        type="button"
        variant="secondary"
        className="px-3 py-1 text-xs"
        onClick={() => setBuka(true)}
        data-testid={`ubah-sandi-${userId}`}
      >
        Ubah sandi
      </Button>
    );
  }

  return (
    <form action={aksi} className="flex flex-col gap-1">
      <input type="hidden" name="userId" value={userId} />
      <div className="flex items-center gap-1">
        <input
          name="kataSandi"
          type="text"
          minLength={8}
          required
          placeholder={`Sandi baru untuk ${nama}`}
          className="w-44 rounded-xl border-2 border-duo-gray px-2 py-1 text-xs outline-none focus:border-duo-blue"
          data-testid={`input-sandi-${userId}`}
        />
        <Button type="submit" className="px-3 py-1 text-xs" disabled={pending}>
          {pending ? "…" : "Simpan"}
        </Button>
      </div>
      {state?.ok && (
        <span
          className="text-xs font-bold text-duo-green"
          data-testid={`sukses-sandi-${userId}`}
        >
          Kata sandi diubah ✓
        </span>
      )}
      {state && !state.ok && state.error && (
        <span className="text-xs font-bold text-duo-red">{state.error}</span>
      )}
    </form>
  );
}
