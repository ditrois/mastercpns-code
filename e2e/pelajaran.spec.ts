import { expect, test } from "@playwright/test";
import {
  daftarPenggunaBaru,
  jawabSoalTampil,
  lanjut,
  masuk,
  pelajaranPertama,
  setHati,
  setPremium,
} from "./fixtures";

test.describe("sesi pelajaran", () => {
  test("pelajaran sempurna: XP, akurasi 100%, runtun 1, node selesai", async ({
    page,
  }) => {
    const { lessonId, kunci } = await pelajaranPertama();
    await daftarPenggunaBaru(page);

    await page.goto(`/pelajaran/${lessonId}`);
    for (let i = 0; i < 5; i++) {
      await jawabSoalTampil(page, kunci, true);
      await expect(page.getByTestId("umpan-balik")).toContainText(/Benar!/);
      await lanjut(page);
    }

    const selesai = page.getByTestId("pelajaran-selesai");
    await expect(selesai).toBeVisible();
    await expect(selesai).toContainText("+15"); // 10 + bonus sempurna 5
    await expect(selesai).toContainText("100%");
    await expect(selesai).toContainText("1 hari");

    // kembali ke jalur: node pertama selesai, node kedua terbuka
    await page.getByRole("link", { name: "Kembali ke Jalur" }).click();
    await expect(page.getByTestId(`pelajaran-${lessonId}`)).toHaveAttribute(
      "data-status",
      "selesai",
    );
    await expect(page.getByTestId("hud-runtun")).toContainText("1");
    await expect(page.getByTestId("hud-xp")).toContainText("15");
  });

  test("pengguna gratis: 3 hati — salah sekali kurangi hati tapi sesi lanjut", async ({
    page,
  }) => {
    const { lessonId, kunci } = await pelajaranPertama();
    const email = await daftarPenggunaBaru(page);

    await page.goto(`/pelajaran/${lessonId}`);
    await expect(page.getByTestId("hati-kuis")).toContainText("3");
    await expect(page.getByTestId("hud-hati")).toContainText("3");

    await jawabSoalTampil(page, kunci, false);
    // sesi masih berjalan, hati berkurang jadi 2
    await expect(page.getByTestId("umpan-balik")).toBeVisible();
    await expect(page.getByTestId("hati-kuis")).toContainText("2");
    // HUD topbar juga ikut turun (regresi #69: dulu tetap menampilkan 3)
    await expect(page.getByTestId("hud-hati")).toContainText("2");
  });

  test("pengguna gratis: 1 hati sisa — jawaban salah menghentikan sesi", async ({
    page,
  }) => {
    const { lessonId, kunci } = await pelajaranPertama();
    const email = await daftarPenggunaBaru(page);
    await setHati(email, 1);

    await page.goto(`/pelajaran/${lessonId}`);
    await expect(page.getByTestId("hati-kuis")).toContainText("1");

    await jawabSoalTampil(page, kunci, false);
    await expect(page.getByTestId("hati-habis")).toBeVisible();
    await expect(page.getByText("Hati habis!")).toBeVisible();
    await expect(page.getByRole("link", { name: "Lihat Premium" })).toBeVisible();
  });

  test("hati habis memblokir masuk pelajaran + tawaran premium", async ({
    page,
  }) => {
    const { lessonId } = await pelajaranPertama();
    const email = await daftarPenggunaBaru(page);
    await setHati(email, 0);

    await page.goto(`/pelajaran/${lessonId}`);
    await expect(page.getByTestId("gerbang-hati-habis")).toBeVisible();
    await expect(page.getByText("Hatimu habis!")).toBeVisible();
    await expect(page.getByTestId("soal-prompt")).toHaveCount(0);
    await expect(
      page.getByRole("link", { name: "Lihat Premium" }),
    ).toBeVisible();
  });

  test("premium: salah tidak kehilangan hati, soal diulang, HUD ∞", async ({
    page,
  }) => {
    const { lessonId, kunci } = await pelajaranPertama();
    // pengguna premium segar — bebas dari progres run sebelumnya
    const email = await daftarPenggunaBaru(page, "Premi");
    await setPremium(email);
    await page.goto("/belajar");
    await expect(page.getByTestId("hud-hati")).toContainText("∞");

    await page.goto(`/pelajaran/${lessonId}`);
    await expect(page.getByTestId("hati-kuis")).toContainText("∞");

    // salah di soal pertama — sesi tetap berjalan
    await jawabSoalTampil(page, kunci, false);
    await expect(page.getByTestId("umpan-balik")).toContainText("Salah");
    await lanjut(page);

    // 4 sisa benar + 1 ulangan benar = selesai dengan akurasi 80%
    for (let i = 0; i < 5; i++) {
      await jawabSoalTampil(page, kunci, true);
      await lanjut(page);
    }
    const selesai = page.getByTestId("pelajaran-selesai");
    await expect(selesai).toBeVisible();
    await expect(selesai).toContainText("80%");
    await expect(selesai).toContainText("+10"); // tanpa bonus sempurna
  });
});

test.describe("halaman premium", () => {
  test("menampilkan paket tahunan 499rb", async ({ page }) => {
    await daftarPenggunaBaru(page);
    await page.goto("/premium");

    await expect(page.getByTestId("paket-tahunan")).toContainText("Rp 499.000");
    await expect(page.getByTestId("paket-tahunan")).toContainText("Berlangganan Sekarang");
  });

  test("pengguna premium melihat status aktif, tanpa nav upsell", async ({
    page,
  }) => {
    await masuk(page, "premium@cpns.test");
    await expect(page).toHaveURL(/\/belajar/);
    await expect(page.getByTestId("nav-premium")).toHaveCount(0);

    await page.goto("/premium");
    await expect(page.getByTestId("sudah-premium")).toBeVisible();
    await expect(page.getByText("Kamu Premium!")).toBeVisible();
  });
});
