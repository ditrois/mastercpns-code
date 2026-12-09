"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import {
  ubahRateAfiliasiAction,
  type HasilUbahRate,
} from "@/server/actions/affiliate";

const awal: HasilUbahRate = null;

export function UbahRateForm({
  affiliateId,
  ratePersen,
  email,
}: {
  affiliateId: string;
  ratePersen: number;
  email: string;
}) {
  const [state, aksi, pending] = useActionState(ubahRateAfiliasiAction, awal);

  return (
    <form action={aksi} className="flex items-center gap-1">
      <input type="hidden" name="affiliateId" value={affiliateId} />
      <input
        name="ratePersen"
        type="number"
        min={0}
        max={100}
        defaultValue={ratePersen}
        aria-label={`Rate komisi ${email}`}
        className="w-14 rounded-lg border-2 border-duo-gray px-1.5 py-0.5 text-xs outline-none focus:border-duo-blue"
        data-testid={`rate-input-${email}`}
      />
      <span className="text-xs text-duo-muted">%</span>
      <Button
        type="submit"
        variant="secondary"
        className="px-2 py-0.5 text-xs"
        disabled={pending}
        data-testid={`rate-simpan-${email}`}
      >
        {pending ? "…" : "Simpan"}
      </Button>
      {state?.ok && (
        <span className="text-xs font-bold text-duo-green">✓</span>
      )}
      {state && !state.ok && state.error && (
        <span className="text-xs font-bold text-duo-red">{state.error}</span>
      )}
    </form>
  );
}
