import { expect, test } from "@playwright/test";

test.describe("halaman landing", () => {
  test("menampilkan judul dan ajakan belajar", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: /Belajar SKD CPNS/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Mulai Belajar" }),
    ).toBeVisible();
  });

  test("menampilkan tiga kategori SKD", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByText("Tes Wawasan Kebangsaan")).toBeVisible();
    await expect(page.getByText("Tes Intelegensi Umum")).toBeVisible();
    await expect(page.getByText("Tes Karakteristik Pribadi")).toBeVisible();
  });

  test("tombol masuk dan daftar sama-sama mudah ditekan", async ({ page }) => {
    await page.goto("/");
    const masuk = page.getByRole("link", { name: "Masuk", exact: true });
    const daftar = page.getByRole("link", { name: "Daftar Gratis", exact: true });
    await expect(masuk).toBeVisible();
    await expect(daftar).toBeVisible();

    const [masukStyle, daftarStyle] = await Promise.all([
      masuk.evaluate((el) => {
        const style = getComputedStyle(el);
        return { fontSize: style.fontSize, paddingTop: style.paddingTop, paddingBottom: style.paddingBottom };
      }),
      daftar.evaluate((el) => {
        const style = getComputedStyle(el);
        return { fontSize: style.fontSize, paddingTop: style.paddingTop, paddingBottom: style.paddingBottom };
      }),
    ]);
    expect(masukStyle).toEqual(daftarStyle);
  });

  test("Clarity terinisialisasi (window.clarity fungsi, tag ter-inject)", async ({
    page,
  }) => {
    await page.goto("/");

    // Regresi: id="clarity" dulu meng-clobber window.clarity menjadi
    // elemen <script>, sehingga init gagal. window.clarity harus fungsi.
    await expect
      .poll(() => page.evaluate(() => typeof (window as { clarity?: unknown }).clarity))
      .toBe("function");

    const tag = page.locator('script[src*="clarity.ms/tag"]');
    await expect(tag).toHaveCount(1);
  });
});
