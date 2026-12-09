import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { IconBrokenHeart } from "@/components/icons";
import { QuizSession } from "@/components/quiz/quiz-session";
import { Button } from "@/components/ui/button";
import { getDb } from "@/db";
import { getCurrentUser } from "@/server/auth/current-user";
import { getHati } from "@/server/services/hearts";
import { getPelajaranUntukDikerjakan } from "@/server/services/lesson-session";
import { getJalurBelajar } from "@/server/services/lessons";

export default async function PelajaranPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  const { lessonId } = await params;
  const db = getDb();

  const pelajaran = await getPelajaranUntukDikerjakan(db, lessonId);
  if (!pelajaran) notFound();

  const { hati, detikMenujuRegen, premium } = await getHati(db, user.id);

  // Status, gate premium, dan cooldown dihitung mandiri untuk kategori pelajaran.
  const jalur = await getJalurBelajar(
    db,
    user.id,
    pelajaran.category,
    premium,
  );
  const jalurHref = `/belajar?kategori=${pelajaran.category}`;

  // Cari unit yang memuat pelajaran ini
  const unitIni = jalur.find((u) =>
    u.pelajaran.some((p) => p.id === lessonId),
  );
  const nodeIni = unitIni?.pelajaran.find((p) => p.id === lessonId);

  // Tolak akses langsung via URL jika terkunci, premium-gated, atau dalam cooldown
  if (!nodeIni || nodeIni.status === "terkunci") redirect(jalurHref);
  if (unitIni?.premiumGate) redirect("/premium");
  if (unitIni?.cooldownSampai) redirect(jalurHref);

  // Pelajaran berikutnya hanya berasal dari jalur kategori yang sama.
  const semuaPelajaran = jalur.flatMap((u) => u.pelajaran);
  const idxSekarang = semuaPelajaran.findIndex((p) => p.id === lessonId);
  const pelajaranBerikutnya = semuaPelajaran[idxSekarang + 1] ?? null;
  const nextLessonId =
    pelajaranBerikutnya && pelajaranBerikutnya.status !== "terkunci"
      ? pelajaranBerikutnya.id
      : null;
  const isLastLesson = idxSekarang === semuaPelajaran.length - 1;
  if (!premium && hati <= 0) {
    const menit = detikMenujuRegen ? Math.ceil(detikMenujuRegen / 60) : 60;
    return (
      <div
        className="flex flex-col items-center gap-4 py-16 text-center"
        data-testid="gerbang-hati-habis"
      >
        <IconBrokenHeart className="h-16 w-16 text-duo-red" />
        <h1 className="text-2xl font-black">Hatimu habis!</h1>
        <p className="max-w-sm text-duo-muted">
          Hati berikutnya pulih dalam ± {menit} menit — atau nikmati hati
          tanpa batas dengan Premium.
        </p>
        <Link href="/premium">
          <Button>Lihat Premium</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-center text-sm font-bold uppercase tracking-wide text-duo-muted">
        {pelajaran.unitTitle} · {pelajaran.title}
      </p>
      <QuizSession
        mode="pelajaran"
        lessonId={pelajaran.id}
        soal={pelajaran.soal}
        hatiAwal={hati}
        premium={premium}
        displayName={user.displayName}
        nextLessonId={nextLessonId}
        isLastLesson={isLastLesson}
        jalurKategori={pelajaran.category}
      />
    </div>
  );
}
