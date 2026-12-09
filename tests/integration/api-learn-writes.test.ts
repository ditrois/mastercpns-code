import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { POST as answers } from "@/app/api/v1/learn/answers/route";
import { POST as complete } from "@/app/api/v1/learn/lessons/[lessonId]/complete/route";
import { DELETE as resetProgress } from "@/app/api/v1/learn/paths/[kategori]/progress/route";
import { GET as paths } from "@/app/api/v1/learn/paths/route";
import { POST as practiceComplete } from "@/app/api/v1/learn/practice/complete/route";
import { GET as practice } from "@/app/api/v1/learn/practice/route";
import { lessonProgress, users } from "@/db/schema";
import { getPelajaranUntukDikerjakan } from "@/server/services/lesson-session";
import { bearer, sesiUji, testDb, truncateMutableTables } from "./helpers";

function req(url: string, token: string, body?: unknown, method = "POST") {
  return new Request(`http://t${url}`, {
    method,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

async function siapkan() {
  const { token } = await sesiUji(testDb());

  const jalur = await paths(
    new Request("http://t/api/v1/learn/paths?kategori=TWK", {
      headers: bearer(token),
    }),
  );
  const lessonId = (await jalur.json()).data.units[0].pelajaran[0].id as string;
  const pelajaran = await getPelajaranUntukDikerjakan(testDb(), lessonId);
  if (!pelajaran) throw new Error("pelajaran tidak ada");
  return { token, lessonId, pelajaran };
}

describe("route tulis pembelajaran", () => {
  beforeEach(async () => {
    await truncateMutableTables(testDb());
  });

  it("jawaban benar tidak mengurangi hati", async () => {
    const { token, pelajaran } = await siapkan();
    const soal = pelajaran.soal[0];
    const benar = soal.options.find((o) => o.isCorrect)!;
    const res = await answers(
      req("/api/v1/learn/answers", token, {
        questionId: soal.id,
        optionId: benar.id,
        mode: "pelajaran",
      }),
    );
    expect(res.status).toBe(200);
    const { data } = await res.json();
    expect(data.benar).toBe(true);
    expect(data.hati).toBe(3);
    expect(typeof data.pembahasan).toBe("string");
  });

  it("jawaban salah mengurangi hati dan mencatat kesalahan", async () => {
    const { token, pelajaran } = await siapkan();
    const soal = pelajaran.soal[0];
    const salah = soal.options.find((o) => !o.isCorrect)!;
    const res = await answers(
      req("/api/v1/learn/answers", token, {
        questionId: soal.id,
        optionId: salah.id,
        mode: "pelajaran",
      }),
    );
    const { data } = await res.json();
    expect(data.benar).toBe(false);
    expect(data.hati).toBe(2);

    const latihan = await practice(
      new Request("http://t/api/v1/learn/practice", {
        headers: { authorization: `Bearer ${token}` },
      }),
    );
    expect((await latihan.json()).data.soal.length).toBe(1);
  });

  it("pengguna premium tidak kehilangan hati saat salah", async () => {
    const { token, pelajaran } = await siapkan();
    await testDb()
      .update(users)
      .set({ premiumUntil: new Date(Date.now() + 86_400_000) })
      .where(eq(users.email, "budi@cpns.test"));

    const soal = pelajaran.soal[0];
    const salah = soal.options.find((o) => !o.isCorrect)!;
    const res = await answers(
      req("/api/v1/learn/answers", token, {
        questionId: soal.id,
        optionId: salah.id,
        mode: "pelajaran",
      }),
    );
    const { data } = await res.json();
    expect(data.premium).toBe(true);
  });

  it("questionId bukan uuid ditolak dengan 400", async () => {
    const { token, pelajaran } = await siapkan();
    const res = await answers(
      req("/api/v1/learn/answers", token, {
        questionId: "bukan-uuid",
        optionId: pelajaran.soal[0].options[0].id,
      }),
    );
    expect(res.status).toBe(400);
  });

  it("menyelesaikan pelajaran memberi XP dan mencatat progres", async () => {
    const { token, lessonId } = await siapkan();
    const res = await complete(
      req(`/api/v1/learn/lessons/${lessonId}/complete`, token, {
        benarPercobaanPertama: 5,
      }),
      { params: Promise.resolve({ lessonId }) },
    );
    expect(res.status).toBe(200);
    const { data } = await res.json();
    expect(data.xp).toBeGreaterThan(0);
    expect(data.akurasi).toBe(100);
    expect(data.bonusSempurna).toBe(true);
    expect(data.ulangan).toBe(false);

    const baris = await testDb()
      .select()
      .from(lessonProgress)
      .where(eq(lessonProgress.lessonId, lessonId));
    expect(baris.length).toBe(1);
  });

  it("benarPercobaanPertama di luar 0..5 ditolak dengan 400", async () => {
    const { token, lessonId } = await siapkan();
    const res = await complete(
      req(`/api/v1/learn/lessons/${lessonId}/complete`, token, {
        benarPercobaanPertama: 99,
      }),
      { params: Promise.resolve({ lessonId }) },
    );
    expect(res.status).toBe(400);
  });

  it("menyelesaikan latihan mengembalikan hasil", async () => {
    const { token, pelajaran } = await siapkan();
    const soal = pelajaran.soal[0];
    const salah = soal.options.find((o) => !o.isCorrect)!;
    await answers(
      req("/api/v1/learn/answers", token, {
        questionId: soal.id,
        optionId: salah.id,
        mode: "pelajaran",
      }),
    );
    const res = await practiceComplete(
      req("/api/v1/learn/practice/complete", token, {}),
    );
    expect(res.status).toBe(200);
    expect(typeof (await res.json()).data.xp).toBe("number");
  });

  it("reset progres jalur menghapus baris dan mengembalikan jumlahnya", async () => {
    const { token, lessonId } = await siapkan();
    await complete(
      req(`/api/v1/learn/lessons/${lessonId}/complete`, token, {
        benarPercobaanPertama: 5,
      }),
      { params: Promise.resolve({ lessonId }) },
    );
    const res = await resetProgress(
      req("/api/v1/learn/paths/TWK/progress", token, undefined, "DELETE"),
      { params: Promise.resolve({ kategori: "TWK" }) },
    );
    expect(res.status).toBe(200);
    expect((await res.json()).data.dihapus).toBe(1);

    const sisa = await testDb()
      .select()
      .from(lessonProgress)
      .where(eq(lessonProgress.lessonId, lessonId));
    expect(sisa.length).toBe(0);
  });

  it("kategori tidak valid pada reset ditolak dengan 400", async () => {
    const { token } = await siapkan();
    const res = await resetProgress(
      req("/api/v1/learn/paths/XYZ/progress", token, undefined, "DELETE"),
      { params: Promise.resolve({ kategori: "XYZ" }) },
    );
    expect(res.status).toBe(400);
  });
});
