import Link from "next/link";
import { cn } from "@/lib/cn";
import { IconLock, IconPlay, IconStar } from "@/components/icons";
import type { PelajaranNode } from "@/server/services/lessons";

const gaya = {
  selesai: "bg-duo-yellow text-white shadow-[0_4px_0_#d9aa00]",
  terbuka: "bg-duo-green text-white shadow-[0_4px_0_var(--color-duo-green-dark)]",
  terkunci: "bg-duo-gray text-duo-muted shadow-[0_4px_0_#c9c9c9]",
} as const;

const IkonNode = { selesai: IconStar, terbuka: IconPlay, terkunci: IconLock } as const;

export function LessonNode({ pelajaran }: { pelajaran: PelajaranNode }) {
  const Ikon = IkonNode[pelajaran.status];
  const isi = (
    <span
      className={cn(
        "flex h-16 w-16 items-center justify-center rounded-full transition",
        gaya[pelajaran.status],
        pelajaran.status !== "terkunci" && "hover:brightness-105",
      )}
      aria-hidden
    >
      <Ikon className="h-7 w-7" />
    </span>
  );

  if (pelajaran.status === "terkunci") {
    return (
      <div
        className="flex flex-col items-center gap-1"
        data-status="terkunci"
        data-testid={`pelajaran-${pelajaran.id}`}
        aria-disabled="true"
      >
        {isi}
        <span className="text-xs font-bold text-duo-muted">
          {pelajaran.title}
        </span>
      </div>
    );
  }

  return (
    <Link
      href={`/pelajaran/${pelajaran.id}`}
      className="flex flex-col items-center gap-1"
      data-status={pelajaran.status}
      data-testid={`pelajaran-${pelajaran.id}`}
    >
      {isi}
      <span className="text-xs font-bold">{pelajaran.title}</span>
      {pelajaran.bestScore !== null && (
        <span className="text-[10px] font-bold text-duo-muted">
          Terbaik: {pelajaran.bestScore}%
        </span>
      )}
    </Link>
  );
}
