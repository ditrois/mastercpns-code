"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { hapusPembayaranAction } from "@/server/actions/admin";

export function HapusPembayaranButton({
  paymentId,
  email,
}: {
  paymentId: string;
  email: string;
}) {
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (
      !window.confirm(
        `Hapus catatan pembayaran dari ${email}? Tindakan ini permanen.`,
      )
    )
      return;
    startTransition(async () => {
      const fd = new FormData();
      fd.set("paymentId", paymentId);
      await hapusPembayaranAction(fd);
    });
  }

  return (
    <Button
      type="button"
      variant="danger"
      className="px-3 py-1 text-xs"
      disabled={pending}
      onClick={handleClick}
      data-testid={`hapus-${email}`}
    >
      {pending ? "Menghapus…" : "Hapus"}
    </Button>
  );
}
