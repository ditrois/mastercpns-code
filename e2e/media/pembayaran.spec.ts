import { expect, test } from "@playwright/test";
import { daftarPenggunaBaru } from "../fixtures";

// Media Fase 9 — GIF alur bayar QRIS + tangkapan layar
test("rekam alur pembayaran QRIS", async ({ page }) => {
  await daftarPenggunaBaru(page, "Budi");

  await page.goto("/premium");
  await page.waitForTimeout(700);
  await page
    .getByTestId("paket-tahunan")
    .getByRole("link", { name: "Pilih Tahunan" })
    .click();

  await expect(page.getByTestId("gambar-qris")).toBeVisible();
  await page.waitForTimeout(900);
  await page.screenshot({
    path: "docs/media/phase-9/bayar-qris.png",
    fullPage: true,
  });

  await page.getByTestId("saya-sudah-bayar").click();
  await expect(page.getByTestId("terima-kasih")).toBeVisible();
  await page.waitForTimeout(700);
  await page.screenshot({ path: "docs/media/phase-9/terima-kasih.png" });
});
