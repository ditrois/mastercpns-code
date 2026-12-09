import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getDb } from "@/db";
import { SKD } from "@/lib/constants";
import { getCurrentUser } from "@/server/auth/current-user";
import { mulaiTryoutAction } from "@/server/actions/tryout";
import { ringkasanTryout } from "@/server/services/tryout";

export default async function TryoutPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  const { riwayat, adaAktif } = await ringkasanTryout(getDb(), user.id);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="text-3xl font-black">Simulasi SKD</h1>

      <div className="rounded-3xl border-2 border-duo-gray p-6">
        <h2 className="font-black">Aturan (format CAT BKN)</h2>
        <ul className="mt-2 list-inside list-disc text-sm text-duo-muted">
          <li>
            {SKD.totalSoal} soal: TWK {SKD.TWK.jumlahSoal}, TIU{" "}
            {SKD.TIU.jumlahSoal}, TKP {SKD.TKP.jumlahSoal}
          </li>
          <li>Waktu {SKD.durasiMenit} menit — berjalan terus, tak bisa dijeda</li>
          <li>TWK/TIU: benar 5 poin, salah/kosong 0; TKP: bobot 1–5</li>
          <li>
            Ambang kelulusan: TWK {SKD.TWK.ambangLulus} · TIU{" "}
            {SKD.TIU.ambangLulus} · TKP {SKD.TKP.ambangLulus}
          </li>
          <li>Waktu habis → jawaban dikumpulkan otomatis</li>
        </ul>
        <form action={mulaiTryoutAction} className="mt-4">
          <Button type="submit" data-testid="mulai-tryout">
            {adaAktif ? "Lanjutkan Tryout" : "Mulai Tryout"}
          </Button>
        </form>
      </div>

      {riwayat.filter((r) => r.submittedAt).length > 0 && (
        <div className="rounded-3xl border-2 border-duo-gray p-6">
          <h2 className="font-black">Riwayat</h2>
          <ul className="mt-2 flex flex-col gap-2">
            {riwayat
              .filter((r) => r.submittedAt)
              .slice(0, 10)
              .map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/tryout/${r.id}/hasil`}
                    className="flex items-center justify-between rounded-2xl border-2 border-duo-gray px-4 py-2 text-sm font-bold hover:bg-duo-gray/20"
                  >
                    <span>
                      {r.submittedAt!.toLocaleDateString("id-ID", {
                        dateStyle: "medium",
                      })}
                    </span>
                    <span>
                      {r.scoreTotal} / {SKD.skorMaksimum}{" "}
                      <span
                        className={
                          r.passed ? "text-duo-green" : "text-duo-red"
                        }
                      >
                        {r.passed ? "LULUS" : "TIDAK LULUS"}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}
