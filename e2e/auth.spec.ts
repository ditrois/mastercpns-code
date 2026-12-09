import { expect, test } from "@playwright/test";
import { daftarPenggunaBaru, masuk, PENGGUNA_E2E } from "./fixtures";

test.describe("autentikasi", () => {
  // Dengan Google OAuth aktif, /daftar hanya menampilkan tombol Google.
  test("/daftar menampilkan tombol Google dan tidak ada input kata sandi", async ({
    page,
  }) => {
    await page.goto("/daftar");
    await expect(page.getByTestId("google-button")).toBeVisible();
    await expect(page.getByLabel("Kata sandi")).toHaveCount(0);
    await expect(page.getByLabel("Email")).toHaveCount(0);
  });

  test("masuk dengan akun seed", async ({ page }) => {
    await masuk(page);
    await expect(page).toHaveURL(/\/belajar/);
    await expect(
      page.getByRole("banner").getByText(PENGGUNA_E2E.displayName),
    ).toBeVisible();
  });

  test("halaman masuk punya tautan 'Lupa kata sandi' ke WhatsApp admin", async ({
    page,
  }) => {
    await page.goto("/masuk");
    const lupa = page.getByTestId("lupa-password");
    await expect(lupa).toBeVisible();
    await expect(lupa).toHaveAttribute("href", /^https:\/\/wa\.me\/\d+\?text=/);
  });

  test("kata sandi salah menampilkan pesan error", async ({ page }) => {
    await masuk(page, PENGGUNA_E2E.email, "sandi-keliru9");
    await expect(
      page.getByText("Email atau kata sandi salah"),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/masuk/);
  });

  // /masuk tetap menampilkan form kata sandi (di samping tombol Google).
  test("/masuk menampilkan tombol Google dan form kata sandi", async ({
    page,
  }) => {
    await page.goto("/masuk");
    await expect(page.getByTestId("google-button")).toBeVisible();
    await expect(page.getByLabel("Kata sandi")).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
  });

  test("halaman terlindungi mengarahkan tamu ke /masuk", async ({ page }) => {
    await page.goto("/belajar");
    await expect(page).toHaveURL(/\/masuk/);
  });

  test("pengguna yang sudah masuk dialihkan dari /masuk dan /daftar", async ({
    page,
  }) => {
    // Gunakan fixture DB-backed agar tidak bergantung pada UI /daftar
    await daftarPenggunaBaru(page);
    await expect(page).toHaveURL(/\/belajar/);

    await page.goto("/masuk");
    await expect(page).toHaveURL(/\/belajar/);

    await page.goto("/daftar");
    await expect(page).toHaveURL(/\/belajar/);
  });

  test("landing statis tetap berfungsi untuk pengguna yang masuk", async ({
    page,
  }) => {
    await masuk(page);
    await expect(page).toHaveURL(/\/belajar/);

    // Landing kini statis (edge-cache). Pengguna yang sudah masuk yang menuju
    // CTA diarahkan kembali ke aplikasi oleh guard (auth) → /belajar.
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Belajar SKD CPNS/i }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Daftar Gratis" }).first().click();
    await expect(page).toHaveURL(/\/belajar/);
  });
});
