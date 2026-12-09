import { expect, test } from "@playwright/test";

// Menghasilkan media untuk PR Fase 1: pnpm media:capture
test("tangkap layar halaman landing", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Lolos SKD CPNS/i }),
  ).toBeVisible();
  await page.waitForTimeout(500); // tunggu font selesai dimuat
  await page.screenshot({
    path: "docs/media/phase-1/landing.png",
    fullPage: true,
  });
});
