import { expect, test } from "@playwright/test";
import {
  daftarPenggunaBaru,
  jawabSoalTampil,
  lanjut,
  pelajaranPertama,
  setPremium,
} from "./fixtures";

test.describe("analitik belajar", () => {
  test("pengguna gratis melihat teaser terkunci", async ({ page }) => {
    await daftarPenggunaBaru(page);
    await page.goto("/profil");
    await expect(page.getByTestId("analitik-terkunci")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Buka dengan Premium" }),
    ).toBeVisible();
    await expect(page.getByTestId("panel-analitik")).toHaveCount(0);
  });

  test("premium melihat tren XP dan penguasaan topik setelah belajar", async ({
    page,
  }) => {
    const { lessonId, kunci } = await pelajaranPertama();
    const email = await daftarPenggunaBaru(page, "Analis");
    await setPremium(email);

    // selesaikan satu pelajaran agar ada data
    await page.goto(`/pelajaran/${lessonId}`);
    for (let i = 0; i < 5; i++) {
      await jawabSoalTampil(page, kunci, true);
      await lanjut(page);
    }
    await expect(page.getByTestId("pelajaran-selesai")).toBeVisible();

    await page.goto("/profil");
    const panel = page.getByTestId("panel-analitik");
    await expect(panel).toBeVisible();
    await expect(panel).toContainText("Tren XP 7 Hari");
    await expect(panel).toContainText("Analogi Verbal");
    await expect(panel).toContainText("1/3 pelajaran · 100%");
    await expect(page.getByTestId("analitik-terkunci")).toHaveCount(0);
  });
});
