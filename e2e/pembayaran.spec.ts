import { expect, test } from "@playwright/test";
import { daftarPenggunaBaru } from "./fixtures";

test.describe("pembayaran QRIS", () => {
  test("alur lengkap: pilih paket → QRIS → sudah bayar → terima kasih + WA", async ({
    page,
  }) => {
    await daftarPenggunaBaru(page);

    await page.goto("/premium");
    await page
      .getByTestId("paket-tahunan")
      .getByRole("link", { name: "Berlangganan Sekarang" })
      .click();

    await expect(page).toHaveURL(/\/premium\/bayar/);
    await expect(page.getByTestId("gambar-qris")).toBeVisible();

    // total transfer = 499.000 + kode unik (100–999) — cek di /premium/bayar sebelum submit
    await expect(page.getByTestId("total-transfer")).toBeVisible({ timeout: 10000 });
    const totalText = await page.getByTestId("total-transfer").innerText();
    const totalAngka = parseInt(totalText.replace(/\D/g, ""), 10);
    expect(totalAngka).toBeGreaterThan(499_000);
    expect(totalAngka).toBeLessThanOrEqual(499_999);

    await page.getByTestId("saya-sudah-bayar").click();
    await expect(page).toHaveURL(/\/premium\/terima-kasih/);
    await expect(page.getByTestId("terima-kasih")).toBeVisible();
    await expect(page.getByText("5 menit–1 jam")).toBeVisible();

    const wa = page.getByTestId("tombol-wa");
    await expect(wa).toBeVisible();
    const href = await wa.getAttribute("href");
    expect(href).toContain("https://wa.me/");
    expect(href).toContain(encodeURIComponent("Tahunan"));

    // status menunggu tampil di /premium; bayar ulang dialihkan
    await page.goto("/premium");
    await expect(page.getByTestId("menunggu-verifikasi")).toBeVisible();
    await page.goto("/premium/bayar");
    await expect(page).toHaveURL(/\/premium\/terima-kasih/);
  });

  test("paket tahunan tampil sebagai utama dengan harga coret & diskon", async ({
    page,
  }) => {
    await daftarPenggunaBaru(page);
    await page.goto("/premium");

    const tahunan = page.getByTestId("paket-tahunan");
    // Harga coret = 12× bulanan (Rp 1.188.000) + persen diskon
    await expect(tahunan.getByTestId("harga-coret-tahunan")).toHaveText(
      "Rp 1.188.000",
    );
    await expect(tahunan.getByText("Rp 499.000")).toBeVisible();
    await expect(tahunan.getByText(/58% off/)).toBeVisible();

    // Paket bulanan juga tersedia
    const bulanan = page.getByTestId("paket-bulanan");
    await expect(bulanan.getByText("Rp 99.000")).toBeVisible();
  });

  test("alur bulanan: pilih bulanan → total transfer 99rb → WhatsApp 'Bulanan'", async ({
    page,
  }) => {
    await daftarPenggunaBaru(page);

    await page.goto("/premium");
    await page
      .getByTestId("paket-bulanan")
      .getByRole("link", { name: "Pilih Bulanan" })
      .click();

    await expect(page).toHaveURL(/\/premium\/bayar\?paket=bulanan/);
    await expect(page.getByTestId("total-transfer")).toBeVisible({
      timeout: 10000,
    });
    const totalAngka = parseInt(
      (await page.getByTestId("total-transfer").innerText()).replace(/\D/g, ""),
      10,
    );
    expect(totalAngka).toBeGreaterThan(99_000);
    expect(totalAngka).toBeLessThanOrEqual(99_999);
    await expect(page.getByText("Bulanan")).toBeVisible();

    await page.getByTestId("saya-sudah-bayar").click();
    await expect(page).toHaveURL(/\/premium\/terima-kasih/);
    const href = await page.getByTestId("tombol-wa").getAttribute("href");
    expect(href).toContain(encodeURIComponent("Bulanan"));
  });

  test("halaman terima kasih tanpa pembayaran pending dialihkan", async ({
    page,
  }) => {
    await daftarPenggunaBaru(page);
    await page.goto("/premium/terima-kasih");
    await expect(page).toHaveURL(/\/premium$/);
  });
});
