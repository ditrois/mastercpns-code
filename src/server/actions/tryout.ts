"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import { getCurrentUser } from "@/server/auth/current-user";
import {
  jawabTryout,
  mulaiTryout,
  submitTryout,
} from "@/server/services/tryout";

async function wajibMasuk() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Harus masuk terlebih dahulu");
  return user;
}

export async function mulaiTryoutAction(): Promise<void> {
  const user = await wajibMasuk();
  const attempt = await mulaiTryout(getDb(), user.id);
  redirect(`/tryout/${attempt.id}`);
}

const skemaJawab = z.object({
  attemptId: z.uuid(),
  questionId: z.uuid(),
  optionId: z.uuid(),
});

export async function jawabTryoutAction(input: {
  attemptId: string;
  questionId: string;
  optionId: string;
}): Promise<{ ok: boolean; alasan?: string }> {
  const user = await wajibMasuk();
  const { attemptId, questionId, optionId } = skemaJawab.parse(input);
  const hasil = await jawabTryout(
    getDb(),
    user.id,
    attemptId,
    questionId,
    optionId,
  );
  return hasil.ok ? { ok: true } : { ok: false, alasan: hasil.alasan };
}

export async function submitTryoutAction(input: {
  attemptId: string;
}): Promise<void> {
  const user = await wajibMasuk();
  const { attemptId } = z.object({ attemptId: z.uuid() }).parse(input);
  await submitTryout(getDb(), user.id, attemptId);
  redirect(`/tryout/${attemptId}/hasil`);
}
