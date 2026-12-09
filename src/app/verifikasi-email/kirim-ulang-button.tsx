"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { kirimUlangVerifikasiAction } from "@/server/actions/auth";

export function KirimUlangButton() {
  const [pending, startTransition] = useTransition();
  const [pesan, setPesan] = useState<string | null>(null);

  function handleClick() {
    startTransition(async () => {
      const hasil = await kirimUlangVerifikasiAction();
      setPesan(hasil.pesan);
    });
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        type="button"
        onClick={handleClick}
        disabled={pending}
        data-testid="kirim-ulang-verifikasi"
      >
        {pending ? "Mengirim…" : "Kirim ulang email verifikasi"}
      </Button>
      {pesan && (
        <p className="text-sm font-bold text-duo-muted" data-testid="pesan-kirim-ulang">
          {pesan}
        </p>
      )}
    </div>
  );
}
