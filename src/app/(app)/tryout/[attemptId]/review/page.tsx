import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getDb } from "@/db";
import { cn } from "@/lib/cn";
import { getCurrentUser } from "@/server/auth/current-user";
import { reviewTryout } from "@/server/services/tryout";

export default async function ReviewTryoutPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  const { attemptId } = await params;
  const soal = await reviewTryout(getDb(), user.id, attemptId).catch(() =>
    null,
  );
  if (!soal) redirect(`/tryout/${attemptId}`);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black">Pembahasan</h1>
        <Link href={`/tryout/${attemptId}/hasil`}>
          <Button variant="secondary">Kembali ke Hasil</Button>
        </Link>
      </div>

      {soal.map((s) => (
        <article
          key={s.nomor}
          className="rounded-3xl border-2 border-duo-gray p-5"
        >
          <p className="text-xs font-bold uppercase text-duo-muted">
            Soal {s.nomor} · {s.category}
          </p>
          <h2 className="mt-1 font-extrabold">{s.prompt}</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {s.options.map((o) => {
              const kunci =
                s.category === "TKP" ? o.weight === 5 : o.isCorrect === true;
              return (
                <li
                  key={o.id}
                  className={cn(
                    "rounded-xl border-2 px-3 py-2 text-sm font-semibold",
                    kunci
                      ? "border-duo-green bg-duo-green/10"
                      : o.dipilih
                        ? "border-duo-red bg-duo-red/10"
                        : "border-duo-gray",
                  )}
                >
                  <span className="mr-1 font-black">{o.label}.</span>
                  {o.content}
                  {s.category === "TKP" && (
                    <span className="ml-2 text-xs text-duo-muted">
                      (bobot {o.weight})
                    </span>
                  )}
                  {o.dipilih && (
                    <span className="ml-2 text-xs font-black">← jawabanmu</span>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-3 rounded-xl bg-duo-blue/10 p-3 text-sm">
            <span className="font-black">Pembahasan: </span>
            {s.explanation}
          </p>
        </article>
      ))}
    </div>
  );
}
