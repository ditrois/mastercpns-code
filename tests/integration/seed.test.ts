import { asc, eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { lessonProgress, lessons, units, users } from "@/db/schema";
import { hitungKonten, seedContent } from "@/db/seed";
import { getJalurBelajar } from "@/server/services/lessons";
import { testDb, truncateMutableTables } from "./helpers";

// TWK: 6 topik ×100 soal → 120 pelajaran (3/unit) → 42 unit
// TIU: 4 topik ×100 + 2 topik ×135 soal → 134 pelajaran → 46 unit
// TKP: 6 topik ×135 soal → 162 pelajaran → 54 unit
// Total: 142 unit, 416 pelajaran, 2080 soal, 10400 opsi
const EKSPEKTASI = {
  units: 142,
  lessons: 416,
  questions: 2080,
  options: 10400,
  lessonQuestions: 2080,
};

// TWK: 42 unit total, 120 pelajaran total
const TWK_UNITS = 42;
const TWK_LESSONS = 120;

// TIU: 46 unit total
const TIU_UNITS = 46;

describe("seed konten", () => {
  it("menghasilkan jumlah baris yang diharapkan dan idempoten", async () => {
    const db = testDb();

    await seedContent(db);
    expect(await hitungKonten(db)).toEqual(EKSPEKTASI);

    // jalankan kedua kali — tidak menduplikasi apa pun
    await seedContent(db);
    expect(await hitungKonten(db)).toEqual(EKSPEKTASI);
  });
});

describe("jalur belajar", () => {
  beforeEach(async () => {
    // konten sudah di-seed di global setup; cukup bersihkan data pengguna
    await truncateMutableTables(testDb());
  });

  async function buatPengguna() {
    const db = testDb();
    const [user] = await db
      .insert(users)
      .values({
        email: "jalur@cpns.test",
        passwordHash: "hash-palsu",
        displayName: "Jalur",
      })
      .returning();
    return user;
  }

  it("pengguna baru: tiap jalur memiliki tepat satu pelajaran terbuka", async () => {
    const db = testDb();
    const user = await buatPengguna();

    const jalurTwk = await getJalurBelajar(db, user.id, "TWK");
    expect(jalurTwk).toHaveLength(TWK_UNITS);
    // Unit pertama adalah pancasila-01
    expect(jalurTwk[0].title).toBe("Pancasila");

    const semuaTwk = jalurTwk.flatMap((u) => u.pelajaran);
    expect(semuaTwk).toHaveLength(TWK_LESSONS);
    expect(semuaTwk.filter((p) => p.status === "terbuka")).toHaveLength(1);
    expect(semuaTwk.filter((p) => p.status === "terkunci")).toHaveLength(
      TWK_LESSONS - 1,
    );

    for (const kategori of ["TIU", "TKP"] as const) {
      const jalur = await getJalurBelajar(db, user.id, kategori);
      const semua = jalur.flatMap((unit) => unit.pelajaran);
      expect(
        semua.filter((pelajaran) => pelajaran.status === "terbuka"),
      ).toHaveLength(1);
    }
  });

  it("menyelesaikan pelajaran membuka pelajaran berikutnya", async () => {
    const db = testDb();
    const user = await buatPengguna();

    // Unit pertama TWK sekarang slug-nya pancasila-01
    const [unitPertama] = await db
      .select()
      .from(units)
      .where(eq(units.slug, "pancasila-01"));
    const pelajaranUnit = await db
      .select()
      .from(lessons)
      .where(eq(lessons.unitId, unitPertama.id))
      .orderBy(asc(lessons.orderIndex));

    await db.insert(lessonProgress).values({
      userId: user.id,
      lessonId: pelajaranUnit[0].id,
      bestScore: 80,
    });

    const jalur = await getJalurBelajar(db, user.id, "TWK");
    expect(jalur[0].pelajaran[0].status).toBe("selesai");
    expect(jalur[0].pelajaran[0].bestScore).toBe(80);
    expect(jalur[0].pelajaran[1].status).toBe("terbuka");
  });

  it("kategori lain tidak terpengaruh progres TWK", async () => {
    const db = testDb();
    const user = await buatPengguna();

    const jalurTiu = await getJalurBelajar(db, user.id, "TIU");
    expect(jalurTiu).toHaveLength(TIU_UNITS);
    expect(jalurTiu[0].pelajaran[0].status).toBe("terbuka");
  });

  it("setiap unit membawa kategorinya", async () => {
    const db = testDb();
    const user = await buatPengguna();

    const jalurTwk = await getJalurBelajar(db, user.id, "TWK");
    expect(jalurTwk.every((u) => u.category === "TWK")).toBe(true);

    const jalurTkp = await getJalurBelajar(db, user.id, "TKP");
    expect(jalurTkp.every((u) => u.category === "TKP")).toBe(true);
  });
});
