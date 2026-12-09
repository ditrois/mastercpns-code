"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ajukanPenarikanAction,
  type HasilPenarikan,
} from "@/server/actions/affiliate";

const awal: HasilPenarikan = { error: null };

export default function TarikKomisiPage() {
  const [state, aksi, pending] = useActionState(ajukanPenarikanAction, awal);

  return (
    <div className="mx-auto w-full max-w-md text-center">
      <h1 className="mb-2 text-2xl font-black">Tarik Komisi</h1>
      <p className="mb-6 text-duo-muted">
        Isi data rekening tujuan. Penarikan diproses admin maksimal 3 hari
        kerja.
      </p>
      <form action={aksi} className="flex flex-col gap-4">
        <Input
          id="amount"
          name="amount"
          type="number"
          min={1}
          label="Jumlah (Rp)"
          placeholder="mis. 50000"
          required
        />
        <Input
          id="bankName"
          name="bankName"
          type="text"
          label="Nama bank"
          placeholder="mis. BCA"
          required
        />
        <Input
          id="accountNumber"
          name="accountNumber"
          type="text"
          label="Nomor rekening"
          placeholder="mis. 1234567890"
          required
        />
        <Input
          id="accountName"
          name="accountName"
          type="text"
          label="Nama pemilik rekening"
          placeholder="Sesuai buku tabungan"
          required
        />
        {state.error && (
          <p role="alert" className="text-sm font-bold text-duo-red">
            {state.error}
          </p>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "Memproses..." : "Ajukan Penarikan"}
        </Button>
      </form>
    </div>
  );
}
