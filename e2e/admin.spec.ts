import { expect, test } from "@playwright/test";
import { daftarPenggunaBaru, masuk, setPremium } from "./fixtures";

test.describe("dasbor admin", () => {
  test("pengguna biasa dialihkan dari /admin", async ({ page }) => {
    await daftarPenggunaBaru(page);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/belajar/);
  });

  test("admin melihat ringkasan lewat nav Admin", async ({ page }) => {
    await masuk(page, "admin@cpns.test");
    await expect(page).toHaveURL(/\/belajar/);

    await page.getByTestId("nav-admin").click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByTestId("statistik-admin")).toBeVisible();
    await expect(page.getByText("Total pengguna")).toBeVisible();
    await expect(page.getByText("Soal TWK")).toBeVisible();
    await expect(page.getByText("Soal TIU")).toBeVisible();
    await expect(page.getByText("Soal TKP")).toBeVisible();
  });

  test("alur verifikasi: pengguna bayar → admin setujui → premium aktif", async ({
    browser,
    page,
  }) => {
    // 1) pengguna baru membuat pembayaran
    const email = await daftarPenggunaBaru(page, "Calon Premium");
    await page.goto("/premium/bayar");
    await page.getByTestId("saya-sudah-bayar").click();
    await expect(page).toHaveURL(/terima-kasih/);

    // 2) admin menyetujui di konteks browser terpisah
    const konteksAdmin = await browser.newContext();
    const halamanAdmin = await konteksAdmin.newPage();
    await masuk(halamanAdmin, "admin@cpns.test");
    await expect(halamanAdmin).toHaveURL(/\/belajar/);
    await halamanAdmin.goto("/admin/pembayaran");
    await halamanAdmin.getByTestId(`setujui-${email}`).click();
    await expect(
      halamanAdmin.getByTestId(`setujui-${email}`),
    ).toHaveCount(0);
    await expect(halamanAdmin.getByText("disetujui").first()).toBeVisible();
    await konteksAdmin.close();

    // 3) pengguna kini premium: HUD ∞
    await page.goto("/belajar");
    await expect(page.getByTestId("hud-hati")).toContainText("∞");
    await page.goto("/premium");
    await expect(page.getByTestId("sudah-premium")).toBeVisible();
  });

  test("admin menghapus pembayaran menunggu", async ({ browser, page }) => {
    // pengguna baru membuat pembayaran pending
    const email = await daftarPenggunaBaru(page, "Calon Hapus");
    await page.goto("/premium/bayar");
    await page.getByTestId("saya-sudah-bayar").click();
    await expect(page).toHaveURL(/terima-kasih/);

    // admin menghapus pembayaran itu
    const konteksAdmin = await browser.newContext();
    const halamanAdmin = await konteksAdmin.newPage();
    halamanAdmin.on("dialog", (d) => d.accept()); // konfirmasi hapus
    await masuk(halamanAdmin, "admin@cpns.test");
    await expect(halamanAdmin).toHaveURL(/\/belajar/);
    await halamanAdmin.goto("/admin/pembayaran");

    const tombolHapus = halamanAdmin.getByTestId(`hapus-${email}`).first();
    await expect(tombolHapus).toBeVisible();
    await tombolHapus.click();

    // baris hilang setelah revalidasi
    await expect(halamanAdmin.getByTestId(`hapus-${email}`)).toHaveCount(0);
    await konteksAdmin.close();
  });

  test("admin mengubah kata sandi pengguna, pengguna bisa masuk dgn sandi baru", async ({
    browser,
    page,
  }) => {
    // pengguna baru
    const email = await daftarPenggunaBaru(page, "Lupa Sandi");
    const sandiBaru = "sandi-baru-admin1";

    // admin ubah sandinya
    const konteksAdmin = await browser.newContext();
    const halamanAdmin = await konteksAdmin.newPage();
    await masuk(halamanAdmin, "admin@cpns.test");
    await expect(halamanAdmin).toHaveURL(/\/belajar/);
    await halamanAdmin.goto(`/admin/pengguna?q=${encodeURIComponent(email)}`);

    const daftar = halamanAdmin.getByTestId("daftar-pengguna");
    const tombolUbah = daftar.getByTestId(/^ubah-sandi-/).first();
    await tombolUbah.click();
    await daftar.getByTestId(/^input-sandi-/).first().fill(sandiBaru);
    await halamanAdmin.getByRole("button", { name: "Simpan" }).click();
    await expect(daftar.getByTestId(/^sukses-sandi-/).first()).toBeVisible();
    await konteksAdmin.close();

    // pengguna masuk dengan sandi baru
    const konteksUser = await browser.newContext();
    const halamanUser = await konteksUser.newPage();
    await masuk(halamanUser, email, sandiBaru);
    await expect(halamanUser).toHaveURL(/\/belajar/);
    await konteksUser.close();
  });

  test("admin mencabut akses premium yang keliru diberikan", async ({
    browser,
    page,
  }) => {
    // pengguna baru yang (keliru) sudah punya premium
    const email = await daftarPenggunaBaru(page, "Salah Premium");
    await setPremium(email, 30);

    const konteksAdmin = await browser.newContext();
    const halamanAdmin = await konteksAdmin.newPage();
    halamanAdmin.on("dialog", (d) => d.accept()); // konfirmasi cabut
    await masuk(halamanAdmin, "admin@cpns.test");
    await expect(halamanAdmin).toHaveURL(/\/belajar/);
    await halamanAdmin.goto(`/admin/pengguna?q=${encodeURIComponent(email)}`);

    const daftar = halamanAdmin.getByTestId("daftar-pengguna");
    // badge premium & tombol cabut tampil untuk pengguna premium
    await expect(daftar.getByTestId(/^premium-badge-/).first()).toBeVisible();
    const tombolCabut = daftar.getByTestId(/^cabut-premium-/).first();
    await expect(tombolCabut).toBeVisible();

    // cabut premium: tombol & badge hilang setelah revalidasi
    await tombolCabut.click();
    await expect(daftar.getByTestId(/^cabut-premium-/)).toHaveCount(0);
    await expect(daftar.getByTestId(/^premium-badge-/)).toHaveCount(0);
    await konteksAdmin.close();
  });

  test("admin: paginasi bank soal antar halaman", async ({ page }) => {
    await masuk(page, "admin@cpns.test");
    await expect(page).toHaveURL(/\/belajar/);

    await page.goto("/admin/soal?kategori=TWK");
    const daftar = page.getByTestId("daftar-soal");
    await expect(daftar).toBeVisible();

    // seed punya banyak soal TWK → pagination tampil
    await expect(page.getByTestId("pagination")).toBeVisible();
    const hal1 = await daftar.locator("li").first().innerText();

    await page.getByTestId("hal-berikutnya").click();
    await expect(page).toHaveURL(/hal=2/);
    const hal2 = await daftar.locator("li").first().innerText();
    expect(hal2).not.toBe(hal1);

    // bisa kembali ke halaman 1
    await page.getByTestId("hal-sebelumnya").click();
    await expect(page).toHaveURL(/hal=1/);
  });

  test("admin mengedit soal dan tersimpan", async ({ page }) => {
    await masuk(page, "admin@cpns.test");
    await expect(page).toHaveURL(/\/belajar/);

    await page.goto("/admin/soal?kategori=TIU");
    await expect(page.getByTestId("daftar-soal")).toBeVisible();
    await page
      .getByTestId("daftar-soal")
      .locator("a")
      .first()
      .click();

    await expect(page).toHaveURL(/\/admin\/soal\/[0-9a-f-]+/);
    const promptBaru = `Soal hasil suntingan e2e ${Date.now()}?`;
    await page.locator('textarea[name="prompt"]').fill(promptBaru);
    await page.getByRole("button", { name: "Simpan" }).click();
    await expect(page.getByTestId("tersimpan")).toBeVisible({ timeout: 15000 });

    await page.goto("/admin/soal?kategori=TIU");
    await expect(page.getByText(promptBaru)).toBeVisible();
  });
});
