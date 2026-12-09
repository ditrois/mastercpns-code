import { expect, test } from "@playwright/test";
import {
  daftarPenggunaBaru,
  jawabSoalTampil,
  lanjut,
  pelajaranPertama,
  setHati,
  setPremium,
} from "./fixtures";

test.describe("latihan kesalahan", () => {
  test("tanpa kesalahan: state kosong", async ({ page }) => {
    await daftarPenggunaBaru(page);
    await page.goto("/latihan");
    await expect(page.getByTestId("latihan-kosong")).toBeVisible();
    await expect(page.getByText("Tidak ada kesalahan!")).toBeVisible();
  });

  test("soal yang salah muncul di latihan; selesai TANPA memulihkan hati", async ({
    page,
  }) => {
    const { lessonId, kunci } = await pelajaranPertama();
    const email = await daftarPenggunaBaru(page);

    // Set 1 hati agar satu jawaban salah langsung menghabiskan hati
    await setHati(email, 1);

    // Pengguna gratis (1 hati): salah sekali → hati habis, kesalahan tercatat
    await page.goto(`/pelajaran/${lessonId}`);
    const promptSalah = await page.getByTestId("soal-prompt").innerText();
    await jawabSoalTampil(page, kunci, false);
    await expect(page.getByTestId("hati-habis")).toBeVisible();

    // Latihan Kesalahan tetap bisa diakses tanpa hati
    await page.goto("/latihan");
    await expect(page.getByTestId("soal-prompt")).toHaveText(promptSalah);

    // Jawab benar → latihan selesai: hanya XP, hati tetap 0
    await jawabSoalTampil(page, kunci, true);
    await lanjut(page);
    const selesai = page.getByTestId("latihan-selesai");
    await expect(selesai).toBeVisible();
    await expect(selesai).toContainText("+5");
    await expect(page.getByText("hati dipulihkan")).toHaveCount(0);
    await expect(page.getByTestId("hud-hati")).toContainText("0");

    // Kesalahan terhapus → kembali ke state kosong
    await page.goto("/latihan");
    await expect(page.getByTestId("latihan-kosong")).toBeVisible();
  });

  test("pengguna premium melihat hati ∞ di halaman latihan", async ({
    page,
  }) => {
    const { lessonId, kunci } = await pelajaranPertama();
    const email = await daftarPenggunaBaru(page);
    await setPremium(email, 30);

    // Premium menjawab salah: hati tetap ∞, kesalahan tetap tercatat.
    // Tunggu POST server action selesai agar kesalahan sudah tersimpan
    // sebelum berpindah halaman (premium tak punya sinyal "hati-habis").
    await page.goto(`/pelajaran/${lessonId}`);
    const promptSalah = await page.getByTestId("soal-prompt").innerText();
    await Promise.all([
      page.waitForResponse(
        (r) => r.request().method() === "POST" && r.request().url().includes("/pelajaran"),
        { timeout: 10000 },
      ),
      jawabSoalTampil(page, kunci, false),
    ]);
    await expect(page.getByTestId("umpan-balik")).toBeVisible();

    // Di halaman latihan, HUD hati harus menampilkan ∞ untuk premium
    await page.goto("/latihan");
    await expect(page.getByTestId("soal-prompt")).toHaveText(promptSalah);
    await expect(page.getByTestId("hud-hati")).toContainText("∞");
  });
});
