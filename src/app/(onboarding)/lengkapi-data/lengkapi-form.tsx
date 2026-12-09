"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { lengkapiDataAction, type LengkapiState } from "@/server/actions/onboarding";

const awal: LengkapiState = { error: null };

export function LengkapiForm({ namaAwal }: { namaAwal: string }) {
  const [state, aksi, pending] = useActionState(lengkapiDataAction, awal);
  return (
    <form action={aksi} className="flex flex-col gap-4">
      <Input
        id="displayName"
        name="displayName"
        label="Nama panggilan"
        placeholder="mis. Budi"
        defaultValue={namaAwal}
        required
      />
      <Input
        id="whatsappNumber"
        name="whatsappNumber"
        type="tel"
        label="Nomor WhatsApp"
        placeholder="mis. 08123456789"
        required
      />
      {state.error && (
        <p role="alert" className="text-sm font-bold text-duo-red">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Menyimpan..." : "Lanjut"}
      </Button>
    </form>
  );
}
