import { redirect } from "next/navigation";
import { LatihanClient } from "@/components/quiz/latihan-client";
import { getDb } from "@/db";
import { getCurrentUser } from "@/server/auth/current-user";
import { getHati } from "@/server/services/hearts";
import { getSoalLatihan } from "@/server/services/latihan";

export default async function LatihanPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");

  const db = getDb();
  const [soal, { hati, premium }] = await Promise.all([
    getSoalLatihan(db, user.id),
    getHati(db, user.id),
  ]);

  return <LatihanClient soal={soal} hatiAwal={hati} premium={premium} />;
}
