import { expect, test } from "@playwright/test";
import { daftarPenggunaBaru, masuk } from "../fixtures";

// Media Fase 10 — dasbor admin + GIF verifikasi pembayaran
test("rekam alur verifikasi pembayaran admin", async ({ browser, page }) => {
  const email = await daftarPenggunaBaru(page, "Pembeli");
  await page.goto("/premium/bayar?paket=tahunan");
  await page.getByTestId("saya-sudah-bayar").click();
  await expect(page).toHaveURL(/terima-kasih/);

  const konteksAdmin = await browser.newContext();
  const admin = await konteksAdmin.newPage();
  await masuk(admin, "admin@cpns.test");
  await expect(admin).toHaveURL(/\/belajar/);
  await admin.goto("/admin");
  await admin.waitForTimeout(700);
  await admin.screenshot({ path: "docs/media/phase-10/ringkasan.png" });

  await admin.goto("/admin/pembayaran");
  await admin.waitForTimeout(700);
  await admin.screenshot({ path: "docs/media/phase-10/pembayaran.png" });
  await admin.getByTestId(`setujui-${email}`).click();
  await expect(admin.getByText("disetujui").first()).toBeVisible();
  await admin.waitForTimeout(600);

  await admin.goto("/admin/pengguna");
  await admin.waitForTimeout(600);
  await admin.screenshot({ path: "docs/media/phase-10/pengguna.png" });

  await admin.goto("/admin/soal");
  await admin.waitForTimeout(600);
  await admin.screenshot({ path: "docs/media/phase-10/soal.png" });
  await konteksAdmin.close();
});
