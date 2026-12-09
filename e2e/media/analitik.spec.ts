import { expect, test } from "@playwright/test";
import {
  daftarPenggunaBaru,
  jawabSoalTampil,
  lanjut,
  pelajaranPertama,
  setPremium,
} from "../fixtures";

// Media Fase 11 — analitik premium vs teaser + landing baru
test("tangkap layar analitik premium dan teaser gratis", async ({
  browser,
  page,
}) => {
  const { lessonId, kunci } = await pelajaranPertama();
  const email = await daftarPenggunaBaru(page, "Analis");
  await setPremium(email);

  await page.goto(`/pelajaran/${lessonId}`);
  await jawabSoalTampil(page, kunci, false);
  await page.waitForTimeout(400);
  await lanjut(page);
  for (let i = 0; i < 5; i++) {
    await jawabSoalTampil(page, kunci, true);
    await lanjut(page);
  }
  await expect(page.getByTestId("pelajaran-selesai")).toBeVisible();

  await page.goto("/profil");
  await expect(page.getByTestId("panel-analitik")).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({
    path: "docs/media/phase-11/analitik-premium.png",
    fullPage: true,
  });

  // teaser pengguna gratis
  const gratis = await browser.newContext();
  const halamanGratis = await gratis.newPage();
  await daftarPenggunaBaru(halamanGratis, "Gratisan");
  await halamanGratis.goto("/profil");
  await expect(halamanGratis.getByTestId("analitik-terkunci")).toBeVisible();
  await halamanGratis.waitForTimeout(400);
  await halamanGratis.screenshot({
    path: "docs/media/phase-11/analitik-teaser.png",
    fullPage: true,
  });
  await gratis.close();

  await page.goto("/");
  await page.waitForTimeout(400);
  await page.screenshot({
    path: "docs/media/phase-11/landing.png",
    fullPage: true,
  });
});
