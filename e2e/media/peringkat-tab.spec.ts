import { expect, test } from "@playwright/test";
import { masuk } from "../fixtures";

// Media — tab papan peringkat
test("tangkap layar tab peringkat", async ({ page }) => {
  await masuk(page);
  await expect(page).toHaveURL(/\/belajar/);

  await page.goto("/peringkat?papan=bulanan");
  await expect(page.getByTestId("daftar-peringkat")).toBeVisible();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "docs/media/peringkat-tab/bulanan.png" });

  await page.goto("/peringkat?papan=sepanjang-masa");
  await expect(page.getByTestId("daftar-peringkat")).toBeVisible();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "docs/media/peringkat-tab/sepanjang-masa.png" });
});
