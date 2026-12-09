import { expect, test } from "@playwright/test";

/**
 * Tes render Google OAuth — memverifikasi bahwa tombol Google muncul
 * di halaman yang benar setelah GOOGLE_CLIENT_ID/SECRET disetel.
 *
 * Round-trip OAuth penuh tidak diuji di sini karena memerlukan server
 * Google sungguhan atau mock OIDC lengkap; cakupan callback ditangani
 * secara terpisah bila E2E_FAKE_GOOGLE disediakan.
 */
test.describe("google oauth render", () => {
  test("/daftar menampilkan tombol Google dan tidak ada input kata sandi", async ({
    page,
  }) => {
    await page.goto("/daftar");
    await expect(page.getByTestId("google-button")).toBeVisible();
    // Mode Google-only: form kata sandi tidak boleh ada
    await expect(page.getByLabel("Kata sandi")).toHaveCount(0);
    await expect(page.getByLabel("Email")).toHaveCount(0);
  });

  test("/masuk menampilkan tombol Google dan form kata sandi", async ({
    page,
  }) => {
    await page.goto("/masuk");
    // Google button tampil
    await expect(page.getByTestId("google-button")).toBeVisible();
    // Form kata sandi tetap ada di /masuk
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Kata sandi")).toBeVisible();
  });
});
