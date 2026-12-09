import { expect, test } from "@playwright/test";
import {
  daftarPenggunaBaru,
  jawabSoalTampil,
  lanjut,
  masuk,
  pelajaranPertama,
} from "../fixtures";

// Media Fase 8 — pelajaran premium (∞), gerbang hati gratis, halaman premium
test("rekam pelajaran premium dengan satu kesalahan", async ({ page }) => {
  const { lessonId, kunci } = await pelajaranPertama();
  await masuk(page, "premium@cpns.test");
  await expect(page).toHaveURL(/\/belajar/);

  await page.goto(`/pelajaran/${lessonId}`);
  await page.waitForTimeout(500);

  // satu jawaban salah (hati tetap ∞, soal diulang)
  await jawabSoalTampil(page, kunci, false);
  await page.waitForTimeout(900);
  await lanjut(page);

  for (let i = 0; i < 5; i++) {
    await jawabSoalTampil(page, kunci, true);
    await page.waitForTimeout(600);
    await lanjut(page);
  }

  await expect(page.getByTestId("pelajaran-selesai")).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "docs/media/phase-8/selesai-premium.png" });
});

test("tangkap layar hati habis pengguna gratis + halaman premium", async ({
  page,
}) => {
  const { lessonId, kunci } = await pelajaranPertama();
  await daftarPenggunaBaru(page, "Gratisan");

  await page.goto(`/pelajaran/${lessonId}`);
  await jawabSoalTampil(page, kunci, false);
  await expect(page.getByTestId("hati-habis")).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "docs/media/phase-8/hati-habis-gratis.png" });

  await page.goto("/premium");
  await expect(page.getByTestId("paket-tahunan")).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({
    path: "docs/media/phase-8/premium.png",
    fullPage: true,
  });
});
