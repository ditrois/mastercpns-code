import { notFound } from "next/navigation";
import { FormEditSoal } from "@/components/admin/form-edit-soal";
import { getDb } from "@/db";
import { getSoalLengkap } from "@/server/services/admin";

export default async function AdminEditSoalPage({
  params,
}: {
  params: Promise<{ questionId: string }>;
}) {
  const { questionId } = await params;
  const soal = await getSoalLengkap(getDb(), questionId);
  if (!soal) notFound();

  return (
    <div className="mx-auto w-full max-w-2xl">
      <h1 className="text-2xl font-black">
        Edit Soal{" "}
        <span className="font-mono text-sm text-duo-muted">{soal.code}</span>
      </h1>
      <FormEditSoal soal={soal} />
    </div>
  );
}
