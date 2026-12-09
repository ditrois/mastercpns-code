import { expect, test } from "@playwright/test";
import { masuk, PENGGUNA_E2E } from "./fixtures";

test.describe("papan peringkat", () => {
  test("papan terisi & terurut, baris sendiri disorot", async ({ page }) => {
    await masuk(page);
    await expect(page).toHaveURL(/\/belajar/);
    await page.goto("/peringkat");

    const daftar = page.getByTestId("daftar-peringkat");
    await expect(daftar).toBeVisible();

    // Papan diisi hingga 20 entri (data asli + dummy) dan diurutkan per XP
    const baris = daftar.locator("li");
    await expect(baris).toHaveCount(20);

    // Juara (130 XP dari seed) tampil di papan
    await expect(daftar).toContainText("Juara");
    await expect(daftar).toContainText("130 XP");

    // XP terurut menurun: baris pertama ≥ baris terakhir
    const ambilXp = async (i: number) => {
      const teks = (await baris.nth(i).innerText()).match(/(\d+)\s*XP/);
      return teks ? Number(teks[1]) : 0;
    };
    expect(await ambilXp(0)).toBeGreaterThanOrEqual(await ambilXp(19));

    // baris milik tester disorot dan bertanda (kamu)
    const saya = page.getByTestId("baris-saya");
    await expect(saya).toBeVisible();
    await expect(saya).toContainText(PENGGUNA_E2E.displayName);
    await expect(saya).toContainText("(kamu)");
  });

  test("tab berpindah antara Bulanan dan Sepanjang Masa", async ({ page }) => {
    await masuk(page);
    await expect(page).toHaveURL(/\/belajar/);
    await page.goto("/peringkat");

    // default: tab Bulanan aktif
    await expect(page.getByTestId("tab-bulanan")).toHaveAttribute(
      "aria-current",
      "page",
    );

    await page.getByTestId("tab-sepanjang-masa").click();
    await expect(page).toHaveURL(/papan=sepanjang-masa/);
    await expect(page.getByTestId("tab-sepanjang-masa")).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.getByText("Total XP sejak bergabung")).toBeVisible();
    await expect(page.getByTestId("daftar-peringkat")).toBeVisible();

    await page.getByTestId("tab-bulanan").click();
    await expect(page).toHaveURL(/papan=bulanan/);
    await expect(page.getByTestId("tab-bulanan")).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});

test.describe("profil", () => {
  test("menampilkan statistik pengguna", async ({ page }) => {
    await masuk(page, "juara@cpns.test");
    await expect(page).toHaveURL(/\/belajar/);
    await page.goto("/profil");

    await expect(page.getByTestId("profil-nama")).toHaveText("Juara");
    const stat = page.getByTestId("statistik");
    await expect(stat).toContainText("130");
    await expect(stat).toContainText("Total XP");
    await expect(stat).toContainText("3 hari");
    await expect(stat).toContainText("5 hari");
  });

  test("riwayat tryout kosong menawarkan simulasi pertama", async ({
    page,
  }) => {
    await masuk(page, "juara@cpns.test");
    await expect(page).toHaveURL(/\/belajar/);
    await page.goto("/profil");
    await expect(
      page.getByText("Coba simulasi SKD pertamamu!"),
    ).toBeVisible();
  });
});
