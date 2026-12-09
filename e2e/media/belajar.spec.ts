import { expect, test } from "@playwright/test";
import { masuk } from "../fixtures";

// Media PR Fase 3 — skill tree per kategori
test("tangkap layar jalur belajar per kategori", async ({ page }) => {
  await masuk(page);
  await expect(page).toHaveURL(/\/belajar/);

  for (const kategori of ["TWK", "TIU", "TKP"] as const) {
    await page.goto(`/belajar?kategori=${kategori}`);
    await expect(page.getByRole("heading", { name: /Unit 1:/ })).toBeVisible();
    await page.waitForTimeout(400);
    await page.screenshot({
      path: `docs/media/phase-3/jalur-${kategori.toLowerCase()}.png`,
      fullPage: true,
    });
  }
});
