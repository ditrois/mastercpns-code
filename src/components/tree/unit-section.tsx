import Link from "next/link";
import type { UnitNode } from "@/server/services/lessons";
import { KATEGORI_NAMA } from "@/lib/constants";
import { IconHourglass, IconPremium } from "@/components/icons";
import { CooldownTimer } from "./cooldown-timer";
import { LessonNode } from "./lesson-node";

export function UnitSection({
  unit,
  nomor,
}: {
  unit: UnitNode;
  nomor: number;
}) {
  const terkunci = unit.premiumGate || !!unit.cooldownSampai;

  return (
    <section aria-labelledby={`unit-${unit.slug}`} className="w-full">
      <div
        className={
          terkunci
            ? "rounded-2xl bg-duo-gray px-5 py-3"
            : "rounded-2xl bg-duo-blue px-5 py-3 text-white"
        }
      >
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span
            data-testid={`unit-kategori-${unit.slug}`}
            className={
              terkunci
                ? "rounded-full bg-duo-muted/20 px-2 py-0.5 text-xs font-black uppercase tracking-wide text-duo-muted"
                : "rounded-full bg-white/25 px-2 py-0.5 text-xs font-black uppercase tracking-wide"
            }
          >
            {unit.category}
          </span>
          <span
            className={
              terkunci
                ? "text-xs font-bold text-duo-muted/80"
                : "text-xs font-bold opacity-90"
            }
          >
            {KATEGORI_NAMA[unit.category]}
          </span>
        </div>
        <h2
          id={`unit-${unit.slug}`}
          className={terkunci ? "font-black text-duo-muted" : "font-black"}
        >
          Unit {nomor}: {unit.title}
        </h2>
        <p className={terkunci ? "text-sm text-duo-muted/80" : "text-sm opacity-90"}>
          {unit.description}
        </p>
      </div>

      {unit.premiumGate ? (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <IconPremium className="h-12 w-12 text-duo-yellow" />
          <p className="font-bold text-duo-muted">Unit ini membutuhkan Premium</p>
          <Link
            href="/premium"
            className="rounded-2xl bg-duo-yellow px-6 py-2 font-black uppercase text-white shadow-[0_4px_0_#d9aa00] transition active:translate-y-1 active:shadow-none"
          >
            Upgrade Premium
          </Link>
        </div>
      ) : unit.cooldownSampai ? (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <IconHourglass className="h-12 w-12 text-duo-muted" />
          <p className="font-bold text-duo-muted">
            Istirahat dulu sebelum melanjutkan
          </p>
          <CooldownTimer sampai={unit.cooldownSampai} />
          <p className="text-sm text-duo-muted">
            atau{" "}
            <Link href="/premium" className="font-bold text-duo-blue">
              upgrade Premium
            </Link>{" "}
            untuk lanjut sekarang
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap items-start justify-center gap-6 py-6">
          {unit.pelajaran.map((p) => (
            <LessonNode key={p.id} pelajaran={p} />
          ))}
        </div>
      )}
    </section>
  );
}
