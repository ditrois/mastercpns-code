import { expect, test } from "@playwright/test";
import { PENGGUNA_E2E } from "../fixtures";

// Media PR Fase 2 — GIF alur auth + tangkapan layar formulir
test("rekam alur autentikasi lengkap", async ({ page }) => {
  await page.goto("/daftar");
  await expect(
    page.getByRole("heading", { name: "Buat akunmu" }),
  ).toBeVisible();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "docs/media/phase-2/daftar.png" });

  await page.getByLabel("Nama panggilan").fill("Budi");
  await page.getByLabel("Email").fill(`media-${Date.now()}@cpns.test`);
  await page.getByLabel("Kata sandi").fill("sandi-rahasia1");
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Daftar" }).click();

  await expect(page).toHaveURL(/\/belajar/);
  await expect(page.getByRole("banner").getByText("Budi")).toBeVisible();
  await page.waitForTimeout(600);

  await page.getByRole("button", { name: "Keluar" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.waitForTimeout(300);

  await page.goto("/masuk");
  await expect(page.getByRole("heading", { name: "Masuk" })).toBeVisible();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "docs/media/phase-2/masuk.png" });

  await page.getByLabel("Email").fill(PENGGUNA_E2E.email);
  await page.getByLabel("Kata sandi").fill(PENGGUNA_E2E.password);
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(
    page.getByRole("banner").getByText(PENGGUNA_E2E.displayName),
  ).toBeVisible();
  await page.waitForTimeout(600);
});
