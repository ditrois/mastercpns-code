import { expect, test } from "@playwright/test";
import { daftarAfiliasiUI, daftarPenggunaBaru, masuk } from "./fixtures";

test.describe("program afiliasi", () => {
  test("halaman /program-afiliasi dapat diakses publik tanpa login", async ({ page }) => {
    await page.goto("/program-afiliasi");
    await expect(page.getByRole("heading", { name: /Ajak Teman/i })).toBeVisible();
    await expect(page.getByText(/20%/).first()).toBeVisible();
    await expect(page.getByText(/Daftar Jadi Afiliasi/).first()).toBeVisible();
  });

  test("pengguna belum daftar melihat form pendaftaran afiliasi", async ({ page }) => {
    await daftarPenggunaBaru(page, "Calon Afiliasi");
    await page.goto("/afiliasi");
    await expect(page.getByTestId("daftar-afiliasi")).toBeVisible();
    await expect(page.getByText(/Program Afiliasi/)).toBeVisible();
  });

  test("daftar afiliasi langsung disetujui dan muncul dasbor", async ({ page }) => {
    await daftarPenggunaBaru(page, "Afiliator Baru");
    await daftarAfiliasiUI(page);

    // Langsung ke dasbor tanpa perlu persetujuan admin
    await expect(page.getByTestId("saldo-afiliasi")).toBeVisible();
    await expect(page.getByText(/Link Referralmu/i)).toBeVisible();
    await expect(page.getByText(/mastercpns.com\?ref=/)).toBeVisible();
  });

  test("dasbor menampilkan komisi hari ini dan minggu ini", async ({ page }) => {
    await daftarPenggunaBaru(page, "Afiliator Komisi");
    await daftarAfiliasiUI(page);

    await expect(page.getByText(/Komisi Hari Ini/i)).toBeVisible();
    await expect(page.getByText(/Komisi Minggu Ini/i)).toBeVisible();
    await expect(page.getByText(/Total Komisi/i)).toBeVisible();
    await expect(page.getByText(/Sudah Ditarik/i)).toBeVisible();
  });

  test("tombol salin link referral tersedia", async ({ page }) => {
    await daftarPenggunaBaru(page, "Afiliator Salin");
    await daftarAfiliasiUI(page);

    const tombolSalin = page.getByRole("button", { name: /Salin/i });
    await expect(tombolSalin).toBeVisible();
  });

  test("admin mengubah rate komisi afiliasi", async ({ browser, page }) => {
    // pengguna baru mendaftar afiliasi
    const email = await daftarPenggunaBaru(page, "Afiliator Rate");
    await daftarAfiliasiUI(page);

    // admin ubah rate-nya jadi 30%
    const konteksAdmin = await browser.newContext();
    const halamanAdmin = await konteksAdmin.newPage();
    await masuk(halamanAdmin, "admin@cpns.test");
    await expect(halamanAdmin).toHaveURL(/\/belajar/);
    await halamanAdmin.goto("/admin/afiliasi");

    const input = halamanAdmin.getByTestId(`rate-input-${email}`);
    await expect(input).toBeVisible();
    await input.fill("30");
    await halamanAdmin.getByTestId(`rate-simpan-${email}`).click();

    // setelah revalidasi, nilai tersimpan 30
    await expect(halamanAdmin.getByTestId(`rate-input-${email}`)).toHaveValue(
      "30",
    );
    await konteksAdmin.close();
  });

  test("link Program Afiliasi ada di footer landing page", async ({ page }) => {
    await page.goto("/");
    const link = page.getByRole("link", { name: /Program Afiliasi/i });
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(/\/program-afiliasi/);
  });
});
