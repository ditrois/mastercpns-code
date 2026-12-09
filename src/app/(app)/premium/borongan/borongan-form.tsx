"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatRupiah, hargaDiskon, PAKET, tierDiskon, type JenisPaket } from "@/lib/harga";
import { buatPesananBoronganAction, type BoronganState } from "@/server/actions/bulk-purchase";

const awal: BoronganState = { error: null };
type Baris = { email: string; paket: JenisPaket };

export function BoronganForm() {
  const [state, aksi, pending] = useActionState(buatPesananBoronganAction, awal);
  const [baris, setBaris] = useState<Baris[]>([{ email: "", paket: "tahunan" }]);

  const jumlah = baris.filter((b) => b.email.trim()).length;
  const diskon = tierDiskon(jumlah);
  const total = baris
    .filter((b) => b.email.trim())
    .reduce((s, b) => s + hargaDiskon(b.paket, diskon), 0);

  return (
    <form action={aksi} className="flex flex-col gap-4" data-testid="borongan-form">
      {baris.map((b, i) => (
        <div key={i} className="flex gap-2" data-testid="borongan-baris">
          <Input
            name="email"
            type="email"
            label={`Email penerima ${i + 1}`}
            placeholder="email penerima"
            value={b.email}
            onChange={(e) =>
              setBaris((xs) => xs.map((x, j) => (j === i ? { ...x, email: e.target.value } : x)))
            }
          />
          <select
            name="paket"
            value={b.paket}
            aria-label="Paket"
            onChange={(e) =>
              setBaris((xs) =>
                xs.map((x, j) => (j === i ? { ...x, paket: e.target.value as JenisPaket } : x)),
              )
            }
            className="rounded-2xl border-2 border-duo-gray px-3 font-bold"
          >
            <option value="tahunan">{PAKET.tahunan.nama}</option>
            <option value="bulanan">{PAKET.bulanan.nama}</option>
          </select>
        </div>
      ))}

      <button
        type="button"
        data-testid="tambah-baris"
        onClick={() => setBaris((xs) => [...xs, { email: "", paket: "tahunan" }])}
        className="text-sm font-bold text-duo-blue"
      >
        + Tambah penerima
      </button>

      <p className="text-sm font-bold" data-testid="ringkasan">
        {jumlah} lisensi · diskon {diskon}% · total {formatRupiah(total)}
      </p>

      {state.error && (
        <p role="alert" className="text-sm font-bold text-duo-red">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Memproses..." : "Lanjut ke pembayaran"}
      </Button>
    </form>
  );
}
