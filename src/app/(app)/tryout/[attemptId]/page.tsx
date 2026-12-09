import { redirect } from "next/navigation";
import { ExamSession } from "@/components/tryout/exam-session";
import { getDb } from "@/db";
import { getCurrentUser } from "@/server/auth/current-user";
import { getTryoutUntukDikerjakan } from "@/server/services/tryout";

export default async function TryoutAktifPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  const { attemptId } = await params;
  const berjalan = await getTryoutUntukDikerjakan(getDb(), user.id, attemptId);

  if (berjalan.status === "selesai") redirect(`/tryout/${attemptId}/hasil`);

  return (
    <ExamSession
      attemptId={attemptId}
      endsAtMs={berjalan.attempt.endsAt.getTime()}
      soalAwal={berjalan.soal}
    />
  );
}
