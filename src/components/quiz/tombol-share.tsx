"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

const MILESTONE = [7, 30];

export function TombolShare({
  runtun,
  displayName,
}: {
  runtun: number;
  displayName: string;
}) {
  const [tersalin, setTersalin] = useState(false);

  if (!MILESTONE.includes(runtun)) return null;

  const teks = `Saya sudah ${runtun} hari berturut-turut belajar SKD CPNS di MasterCPNS! 🔥 Yuk belajar bareng: https://www.mastercpns.com`;
  const urlWa = `https://wa.me/?text=${encodeURIComponent(teks)}`;

  async function salin() {
    await navigator.clipboard.writeText(teks);
    setTersalin(true);
    setTimeout(() => setTersalin(false), 2000);
  }

  return (
    <div
      className="flex flex-col items-center gap-3 rounded-2xl border-2 border-duo-green p-4"
      data-testid="tombol-share"
    >
      <p className="font-extrabold">
        Keren, {displayName}! Runtun {runtun} hari 🔥 Bagikan pencapaianmu:
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <a href={urlWa} target="_blank" rel="noopener noreferrer">
          <Button type="button">Bagikan ke WhatsApp</Button>
        </a>
        <Button type="button" variant="secondary" onClick={salin}>
          {tersalin ? "Tersalin!" : "Salin Teks"}
        </Button>
      </div>
    </div>
  );
}
