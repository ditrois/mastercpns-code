"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { daftarAction, type AuthFormState } from "@/server/actions/auth";

const awal: AuthFormState = { error: null };

export function DaftarForm() {
  const [state, aksi, pending] = useActionState(daftarAction, awal);

  return (
    <div className="w-full max-w-md text-center">
      <h1 className="mb-6 text-2xl font-black">Buat akunmu</h1>
      <form action={aksi} className="flex flex-col gap-4" noValidate>
        <Input
          id="displayName"
          name="displayName"
          label="Nama panggilan"
          placeholder="mis. Budi"
          defaultValue={state.nilai?.displayName ?? ""}
          required
        />
        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="kamu@contoh.id"
          defaultValue={state.nilai?.email ?? ""}
          required
        />
        <Input
          id="password"
          name="password"
          type="password"
          label="Kata sandi"
          placeholder="Minimal 8 karakter"
          required
        />
        <Input
          id="whatsappNumber"
          name="whatsappNumber"
          type="tel"
          label="Nomor WhatsApp"
          placeholder="mis. 08123456789"
          defaultValue={state.nilai?.whatsappNumber ?? ""}
          required
        />
        {state.error && (
          <p role="alert" className="text-sm font-bold text-duo-red">
            {state.error}
          </p>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "Memproses..." : "Daftar"}
        </Button>
      </form>
      <p className="mt-6 text-sm text-duo-muted">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="font-bold text-duo-blue">
          Masuk
        </Link>
      </p>
    </div>
  );
}
