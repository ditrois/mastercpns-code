"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { masukAction, type AuthFormState } from "@/server/actions/auth";

const awal: AuthFormState = { error: null };

export function MasukForm() {
  const [state, aksi, pending] = useActionState(masukAction, awal);

  return (
    <form action={aksi} className="flex flex-col gap-4">
      <Input
        id="email"
        name="email"
        type="email"
        label="Email"
        placeholder="kamu@contoh.id"
        required
      />
      <Input
        id="password"
        name="password"
        type="password"
        label="Kata sandi"
        placeholder="Kata sandimu"
        required
      />
      {state.error && (
        <p role="alert" className="text-sm font-bold text-duo-red">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Memproses..." : "Masuk"}
      </Button>
    </form>
  );
}
