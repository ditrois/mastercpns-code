"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { cabutPremiumAction } from "@/server/actions/admin";

export function CabutPremiumButton({
  userId,
  nama,
}: {
  userId: string;
  nama: string;
}) {
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (
      !window.confirm(
        `Cabut akses premium "${nama}"? Pengguna akan langsung menjadi non-premium.`,
      )
    )
      return;
    startTransition(async () => {
      const fd = new FormData();
      fd.set("userId", userId);
      await cabutPremiumAction(fd);
    });
  }

  return (
    <Button
      type="button"
      variant="danger"
      className="px-3 py-1 text-xs"
      disabled={pending}
      onClick={handleClick}
      data-testid={`cabut-premium-${userId}`}
    >
      {pending ? "Mencabut…" : "Cabut premium"}
    </Button>
  );
}
