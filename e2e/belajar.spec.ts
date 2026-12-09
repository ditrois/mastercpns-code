import { expect, test } from "@playwright/test";
import { masuk } from "./fixtures";

test.describe("jalur belajar", () => {
  test.beforeEach(async ({ page }) => {
    await masuk(page);
    await expect(page).toHaveURL(/\/belajar/);
  });

  test("meminta pengguna memilih jalur sebelum menampilkan pelajaran", async ({
    page,
  }) => {
    await expect(
      page.getByRole("heading", { name: "Mau belajar apa hari ini?" }),
    ).toBeVisible();
    const navigasi = page.getByRole("navigation", {
      name: "Pilih jalur belajar",
    });
    await expect(navigasi.getByRole("link")).toHaveCount(3);
    await expect(
      navigasi.getByRole("link", {
        name: /TWK Tes Wawasan Kebangsaan/,
      }),
    ).toBeVisible();
    await expect(
      navigasi.getByRole("link", { name: /TIU Tes Intelegensi Umum/ }),
    ).toBeVisible();
    await expect(
      navigasi.getByRole("link", {
        name: /TKP Tes Karakteristik Pribadi/,
      }),
    ).toBeVisible();
    await expect(page.getByRole("searchbox")).not.toBeVisible();
    await expect(page.getByRole("heading", { level: 2 })).not.toBeVisible();
  });

  test("memfilter kategori dan mencari topik", async ({ page }) => {
    await page
      .getByRole("navigation", { name: "Pilih jalur belajar" })
      .getByRole("link", { name: /TWK Tes Wawasan Kebangsaan/ })
      .click();
    await expect(page).toHaveURL(/kategori=TWK/);
    await expect(page.getByRole("heading", { name: /Pancasila/ }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: /Analogi Verbal/ })).not.toBeVisible();

    await page.getByRole("searchbox", { name: "Cari topik pelajaran" }).fill("UUD 1945");
    await page.getByRole("button", { name: "Cari" }).click();
    await expect(page).toHaveURL(/q=UUD(\+|%20)1945/);
    await expect(page.getByRole("heading", { name: /UUD 1945/ }).first()).toBeVisible();
  });

  test("setiap unit menampilkan label kategori (TWK/TIU/TKP)", async ({
    page,
  }) => {
    await page.goto("/belajar?kategori=TIU");
    const unitTiu = page.getByRole("region", {
      name: "Unit 1: Analogi Verbal",
      exact: true,
    });
    await expect(unitTiu.getByText("TIU", { exact: true })).toBeVisible();
    await expect(unitTiu.getByText("Tes Intelegensi Umum")).toBeVisible();

    await page.goto("/belajar?kategori=TKP");
    const unitTkp = page.getByRole("region", {
      name: "Unit 1: Pelayanan Publik",
      exact: true,
    });
    await expect(unitTkp.getByText("TKP", { exact: true })).toBeVisible();
  });

  test("setiap jalur memiliki tepat satu pelajaran hijau", async ({ page }) => {
    for (const kategori of ["TWK", "TIU", "TKP"] as const) {
      await page.goto(`/belajar?kategori=${kategori}`);
      const terbuka = page.locator('[data-status="terbuka"]');
      await expect(terbuka).toHaveCount(1);
      await expect(terbuka).toBeVisible();

      const terkunci = page.locator('[data-status="terkunci"]').first();
      await expect(terkunci).toBeVisible();
      await expect(terkunci).toHaveAttribute("aria-disabled", "true");
      expect(await terkunci.evaluate((el) => el.tagName)).not.toBe("A");
    }
  });

  test("pengguna baru: tidak ada tombol atas, ada tombol bawah", async ({
    page,
  }) => {
    await page.goto("/belajar?kategori=TWK");
    await expect(page.getByTestId("muat-atas")).not.toBeVisible();
    await expect(page.getByTestId("muat-bawah")).toBeVisible();
  });

  test("dari=0: menampilkan halaman pertama jalur", async ({ page }) => {
    await page.goto("/belajar?kategori=TWK&dari=0");
    await expect(
      page.getByRole("heading", { name: "Unit 1: Pancasila", exact: true }),
    ).toBeVisible();
    await expect(page.getByTestId("muat-atas")).not.toBeVisible();
  });

  test("muat bawah: klik tombol bawah memuat unit berikutnya", async ({
    page,
  }) => {
    await page.goto("/belajar?kategori=TWK");
    await page.getByTestId("muat-bawah").click();
    await expect(page).toHaveURL(/dari=10/);
    // Unit 11+ — pastikan unit 1 TWK tidak lagi tampil
    await expect(
      page.getByRole("heading", { name: "Unit 1: Pancasila", exact: true }),
    ).not.toBeVisible();
    // Sekarang ada tombol atas
    await expect(page.getByTestId("muat-atas")).toBeVisible();
  });

  test("muat atas: klik dari window tengah kembali ke window sebelumnya", async ({
    page,
  }) => {
    await page.goto("/belajar?kategori=TWK&dari=10");
    await page.getByTestId("muat-atas").click();
    await expect(page).toHaveURL(/dari=0/);
    await expect(
      page.getByRole("heading", { name: "Unit 1: Pancasila", exact: true }),
    ).toBeVisible();
  });
});
