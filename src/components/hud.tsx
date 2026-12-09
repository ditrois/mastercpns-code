import { IconFlame, IconHeart, IconStar } from "@/components/icons";

export function Hud({
  hati,
  runtun,
  xp,
  premium = false,
}: {
  hati: number;
  runtun: number;
  xp: number;
  premium?: boolean;
}) {
  return (
    <div className="flex shrink-0 items-center gap-2 text-xs font-black sm:gap-4 sm:text-sm">
      <span className="flex items-center gap-0.5 text-duo-red sm:gap-1" title="Hati" data-testid="hud-hati">
        <IconHeart className="h-4 w-4 sm:h-5 sm:w-5" />
        {premium ? "∞" : hati}
      </span>
      <span className="flex items-center gap-0.5 text-duo-orange sm:gap-1" title="Runtun harian" data-testid="hud-runtun">
        <IconFlame className="h-4 w-4 sm:h-5 sm:w-5" />
        {runtun}
      </span>
      <span className="flex items-center gap-0.5 text-duo-yellow sm:gap-1" title="Total XP" data-testid="hud-xp">
        <IconStar className="h-4 w-4 sm:h-5 sm:w-5" />
        {xp}
      </span>
    </div>
  );
}
