"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { KategoriSkd } from "@/lib/constants";
import {
  perbaruiSoalAction,
  type HasilEditSoal,
} from "@/server/actions/admin";

type Soal = {
  id: string;
  code: string;
  category: KategoriSkd;
  prompt: string;
  explanation: string;
  options: {
    id: string;
    label: string;
    content: string;
    isCorrect: boolean | null;
    weight: number | null;
  }[];
};

const awal: HasilEditSoal = { ok: false, error: null };

export function FormEditSoal({ soal }: { soal: Soal }) {
  const [state, aksi, pending] = useActionState(perbaruiSoalAction, awal);
  const mcq = soal.category !== "TKP";

  return (
    <form action={aksi} className="mt-4 flex flex-col gap-4">
      <input type="hidden" name="questionId" value={soal.id} />
      <input type="hidden" name="category" value={soal.category} />

      <label className="flex flex-col gap-1">
        <span className="text-sm font-bold text-duo-muted">Soal</span>
        <textarea
          name="prompt"
          defaultValue={soal.prompt}
          rows={3}
          className="rounded-2xl border-2 border-duo-gray px-4 py-3 font-semibold outline-none focus:border-duo-blue"
        />
      </label>

      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-bold text-duo-muted">
          Opsi {mcq ? "(pilih kunci jawaban)" : "(atur bobot 1–5, unik)"}
        </legend>
        {soal.options.map((o, i) => (
          <div key={o.id} className="flex items-center gap-2">
            <input type="hidden" name={`opsi-${i}-id`} value={o.id} />
            <span className="font-black">{o.label}.</span>
            <input
              name={`opsi-${i}-content`}
              defaultValue={o.content}
              className="flex-1 rounded-2xl border-2 border-duo-gray px-3 py-2 text-sm font-semibold outline-none focus:border-duo-blue"
            />
            {mcq ? (
              <label className="flex items-center gap-1 text-xs font-bold">
                <input
                  type="radio"
                  name="kunci"
                  value={o.id}
                  defaultChecked={o.isCorrect === true}
                />
                kunci
              </label>
            ) : (
              <select
                name={`opsi-${i}-weight`}
                defaultValue={o.weight ?? 1}
                className="rounded-xl border-2 border-duo-gray px-2 py-1 text-sm font-bold"
                aria-label={`Bobot opsi ${o.label}`}
              >
                {[1, 2, 3, 4, 5].map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}
      </fieldset>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-bold text-duo-muted">Pembahasan</span>
        <textarea
          name="explanation"
          defaultValue={soal.explanation}
          rows={3}
          className="rounded-2xl border-2 border-duo-gray px-4 py-3 font-semibold outline-none focus:border-duo-blue"
        />
      </label>

      {state.error && (
        <p role="alert" className="text-sm font-bold text-duo-red">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="text-sm font-bold text-duo-green" data-testid="tersimpan">
          Perubahan tersimpan ✓
        </p>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan..." : "Simpan"}
        </Button>
        <Link href="/admin/soal">
          <Button type="button" variant="secondary">
            Kembali
          </Button>
        </Link>
      </div>
    </form>
  );
}
