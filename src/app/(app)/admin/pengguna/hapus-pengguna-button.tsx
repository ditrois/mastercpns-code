"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { hapusPenggunaAction } from "@/server/actions/admin";

export function HapusPenggunaButton({ userId, nama }: { userId: string; nama: string }) {
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!window.confirm(`Hapus pengguna "${nama}"? Semua data termasuk pembayaran, progres, dan sesi akan dihapus permanen.`)) return;
    startTransition(async () => {
      const fd = new FormData();
      fd.set("userId", userId);
      await hapusPenggunaAction(fd);
    });
  }

  return (
    <Button
      type="button"
      variant="danger"
      className="px-3 py-1 text-xs"
      disabled={pending}
      onClick={handleClick}
    >
      {pending ? "Menghapus…" : "Hapus"}
    </Button>
  );
}
