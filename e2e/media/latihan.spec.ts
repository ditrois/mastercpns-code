import { expect, test } from "@playwright/test";
import {
  daftarPenggunaBaru,
  jawabSoalTampil,
  lanjut,
  masuk,
  pelajaranPertama,
} from "../fixtures";

// Media PR Fase 7 — GIF alur Latihan Kesalahan + tampilan mobile
test("rekam alur latihan kesalahan", async ({ page }) => {
  const { lessonId, kunci } = await pelajaranPertama();
  await daftarPenggunaBaru(page, "Budi");

  await page.goto(`/pelajaran/${lessonId}`);
  await page.waitForTimeout(500);
  await jawabSoalTampil(page, kunci, false);
  await page.waitForTimeout(700);
  await lanjut(page);
  for (let i = 0; i < 5; i++) {
    await jawabSoalTampil(page, kunci, true);
    await page.waitForTimeout(400);
    await lanjut(page);
  }
  await expect(page.getByTestId("pelajaran-selesai")).toBeVisible();

  await page.goto("/latihan");
  await page.waitForTimeout(700);
  await jawabSoalTampil(page, kunci, true);
  await page.waitForTimeout(800);
  await lanjut(page);
  await expect(page.getByTestId("latihan-selesai")).toBeVisible();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/media/phase-7/latihan-selesai.png" });
});

test.describe("tampilan mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("tangkap layar mobile", async ({ page }) => {
    await masuk(page);
    await expect(page).toHaveURL(/\/belajar/);
    await page.waitForTimeout(500);
    await page.screenshot({
      path: "docs/media/phase-7/mobile-belajar.png",
      fullPage: true,
    });

    await page.goto("/peringkat");
    await expect(page.getByTestId("daftar-peringkat")).toBeVisible();
    await page.waitForTimeout(400);
    await page.screenshot({ path: "docs/media/phase-7/mobile-peringkat.png" });
  });
});
