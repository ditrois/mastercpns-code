import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getDb } from "@/db";
import { buatLisensiGrupAction, hapusLisensiGrupAction } from "@/server/actions/group-license";
import { daftarLisensiGrup } from "@/server/services/group-license";

export default async function AdminLisensiGrupPage() {
  const lisensi = await daftarLisensiGrup(getDb());

  return (
    <div className="flex flex-col gap-8">
      <section>
        <h1 className="text-2xl font-black">Lisensi Grup</h1>
        {lisensi.length === 0 ? (
          <p className="mt-2 text-duo-muted">Belum ada lisensi grup.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b-2 border-duo-gray text-xs font-black uppercase text-duo-muted">
                  <th className="px-3 py-2">Kode</th>
                  <th className="px-3 py-2">Slot</th>
                  <th className="px-3 py-2">Terpakai</th>
                  <th className="px-3 py-2">Berlaku sampai</th>
                  <th className="px-3 py-2">Catatan</th>
                  <th className="px-3 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {lisensi.map((l) => (
                  <tr key={l.id} className="border-b border-duo-gray">
                    <td className="px-3 py-2 font-black">{l.code}</td>
                    <td className="px-3 py-2">{l.slots}</td>
                    <td className="px-3 py-2">{l.used}</td>
                    <td className="px-3 py-2">
                      {l.validUntil.toLocaleDateString("id-ID")}
                    </td>
                    <td className="px-3 py-2 text-duo-muted">
                      {l.notes ?? "—"}
                    </td>
                    <td className="px-3 py-2">
                      {l.used === 0 && (
                        <form action={hapusLisensiGrupAction}>
                          <input type="hidden" name="id" value={l.id} />
                          <Button
                            type="submit"
                            variant="secondary"
                            className="px-2 py-1 text-xs text-duo-red"
                            data-testid={`hapus-lisensi-${l.code}`}
                          >
                            Hapus
                          </Button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="text-xl font-black">Buat Lisensi Baru</h2>
        <form
          action={buatLisensiGrupAction}
          className="mt-4 flex max-w-md flex-col gap-4"
        >
          <Input
            id="code"
            name="code"
            type="text"
            label="Kode"
            placeholder="mis. BIMBEL2026"
            required
          />
          <Input
            id="slots"
            name="slots"
            type="number"
            min={1}
            defaultValue={10}
            label="Jumlah slot"
            required
          />
          <Input
            id="validDays"
            name="validDays"
            type="number"
            min={1}
            defaultValue={30}
            label="Masa berlaku (hari)"
            required
          />
          <Input
            id="notes"
            name="notes"
            type="text"
            label="Catatan (opsional)"
            placeholder="mis. Bimbel Sukses Jaya"
          />
          <Button type="submit">Buat Lisensi</Button>
        </form>
      </section>
    </div>
  );
}
