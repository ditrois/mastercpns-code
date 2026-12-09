"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  tebusKodeGrupAction,
  type HasilTebusKode,
} from "@/server/actions/group-license";

const awal: HasilTebusKode = { error: null };

export default function KodeGrupPage() {
  const [state, aksi, pending] = useActionState(tebusKodeGrupAction, awal);

  return (
    <div className="mx-auto w-full max-w-md text-center">
      <h1 className="mb-2 text-2xl font-black">Kode Grup</h1>
      <p className="mb-6 text-duo-muted">
        Punya kode dari bimbel atau instansimu? Masukkan di sini untuk
        mengaktifkan Premium.
      </p>
      <form action={aksi} className="flex flex-col gap-4">
        <Input
          id="code"
          name="code"
          type="text"
          label="Kode lisensi"
          placeholder="mis. BIMBEL2026"
          required
        />
        {state.error && (
          <p role="alert" className="text-sm font-bold text-duo-red">
            {state.error}
          </p>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "Memproses..." : "Aktifkan"}
        </Button>
      </form>
    </div>
  );
}
