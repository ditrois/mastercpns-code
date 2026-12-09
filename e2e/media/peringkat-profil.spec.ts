import { expect, test } from "@playwright/test";
import { masuk } from "../fixtures";

// Media PR Fase 6 — papan peringkat & profil
test("tangkap layar peringkat dan profil", async ({ page }) => {
  await masuk(page);
  await expect(page).toHaveURL(/\/belajar/);

  await page.goto("/peringkat");
  await expect(page.getByTestId("daftar-peringkat")).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({
    path: "docs/media/phase-6/peringkat.png",
    fullPage: true,
  });

  await page.goto("/profil");
  await expect(page.getByTestId("statistik")).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({
    path: "docs/media/phase-6/profil.png",
    fullPage: true,
  });
});
