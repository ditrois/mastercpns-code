import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getDb } from "@/db";
import { tryoutAttempts } from "@/db/schema";
import { cn } from "@/lib/cn";
import { SKD } from "@/lib/constants";
import { getCurrentUser } from "@/server/auth/current-user";

export default async function HasilTryoutPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  const { attemptId } = await params;
  const [attempt] = await getDb()
    .select()
    .from(tryoutAttempts)
    .where(
      and(
        eq(tryoutAttempts.id, attemptId),
        eq(tryoutAttempts.userId, user.id),
      ),
    );
  if (!attempt) notFound();
  if (!attempt.submittedAt) redirect(`/tryout/${attemptId}`);

  const kategori = [
    { nama: "TWK", skor: attempt.scoreTwk ?? 0, ambang: SKD.TWK.ambangLulus },
    { nama: "TIU", skor: attempt.scoreTiu ?? 0, ambang: SKD.TIU.ambangLulus },
    { nama: "TKP", skor: attempt.scoreTkp ?? 0, ambang: SKD.TKP.ambangLulus },
  ];

  return (
    <div
      className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 text-center"
      data-testid="hasil-tryout"
    >
      <h1 className="text-3xl font-black">Hasil Simulasi SKD</h1>

      <p
        className={cn(
          "rounded-2xl px-6 py-2 text-2xl font-black text-white",
          attempt.passed ? "bg-duo-green" : "bg-duo-red",
        )}
        data-testid="status-kelulusan"
      >
        {attempt.passed ? "LULUS" : "TIDAK LULUS"}
      </p>

      <p className="text-lg font-bold">
        Total: <span data-testid="skor-total">{attempt.scoreTotal}</span> /{" "}
        {SKD.skorMaksimum}
      </p>

      <div className="grid w-full gap-4 sm:grid-cols-3">
        {kategori.map((k) => {
          const lulus = k.skor >= k.ambang;
          return (
            <div
              key={k.nama}
              className="rounded-3xl border-2 border-duo-gray p-4"
              data-testid={`hasil-${k.nama.toLowerCase()}`}
            >
              <p className="font-black">{k.nama}</p>
              <p
                className={cn(
                  "text-3xl font-black",
                  lulus ? "text-duo-green" : "text-duo-red",
                )}
              >
                {k.skor}
              </p>
              <p className="text-xs font-bold text-duo-muted">
                ambang {k.ambang} · {lulus ? "lulus" : "belum"}
              </p>
            </div>
          );
        })}
      </div>

      <div className="flex gap-3">
        {/* <a> biasa (bukan Link): payload review 110 soal terlalu besar untuk
            navigasi RSC Next 16 di produksi — stream data macet, dokumen penuh
            tidak. */}
        <a
          href={`/tryout/${attemptId}/review`}
          className="rounded-2xl border-2 border-duo-gray bg-white px-6 py-3 font-black uppercase tracking-wide text-duo-blue shadow-[0_4px_0_var(--color-duo-gray)] transition active:translate-y-1 active:shadow-none"
        >
          Lihat Pembahasan
        </a>
        <Link href="/tryout">
          <Button>Selesai</Button>
        </Link>
      </div>
    </div>
  );
}
