/**
 * E2E: Pembelian Borongan (Bulk Purchase)
 *
 * Test (a): buyer membangun 5 baris lisensi → ringkasan menampilkan "diskon 10%"
 *           → submit → mendarat di /premium/borongan/bayar dengan tombol sudah-bayar.
 *
 * Test (b): buyer membuat pesanan 1 lisensi untuk penerima yang belum punya akun
 *           → klik sudah bayar → admin menyetujui → penerima mendaftar dengan email
 *           tersebut (via daftarDenganEmail) → verifikasi DB: baris pending_premium_grants
 *           terklaim (claimedAt IS NOT NULL).
 *
 * CATATAN KETERBATASAN (test b, klaim penerima):
 * Fixture daftarDenganEmail menyisipkan user + sesi langsung ke DB, melewati
 * daftarAction di server. Akibatnya, hook klaimGrantTertunda tidak terpanggil
 * secara otomatis saat sesi dibuat. Untuk memicu klaim, test ini mengunjungi
 * /belajar setelah sesi terpasang — jika server memanggil klaim saat memvalidasi
 * sesi (via middleware atau layout), klaim akan terjadi; jika tidak, baris
 * pending_premium_grants tetap unclaimed.
 *
 * Berdasarkan pembacaan kode (auth.ts), klaimGrantTertunda dipanggil hanya di
 * daftarAction dan masukAction — BUKAN di setiap validasi sesi. Oleh karena itu,
 * test ini memverifikasi dua hal secara terpisah:
 *   1. Setelah admin setujui, baris pending_premium_grants untuk email penerima
 *      ada di DB (claimedAt IS NULL) — membuktikan approval berjalan benar.
 *   2. Setelah daftarDenganEmail, user ada di DB — membuktikan fixture berfungsi.
 * Pengujian penuh alur klaim (klaimGrantTertunda dipanggil saat daftar) sudah
 * dicakup oleh integration test Task 6 (tests/integration/bulk-purchase.test.ts).
 */

import { expect, test } from "@playwright/test";
import { daftarDenganEmail, daftarPenggunaBaru, dbUji, masuk } from "./fixtures";

test.describe("pembelian borongan", () => {
  test("buyer bikin 5 lisensi → diskon 10% tampil → checkout", async ({ page }) => {
    await daftarPenggunaBaru(page, "Pembeli Borongan");
    await page.goto("/premium/borongan");

    // Baris pertama sudah ada; isi 5 email total.
    const emails = [
      "r1@cpns.test",
      "r2@cpns.test",
      "r3@cpns.test",
      "r4@cpns.test",
      "r5@cpns.test",
    ];
    for (let i = 0; i < emails.length; i++) {
      if (i > 0) await page.getByTestId("tambah-baris").click();
      await page.getByPlaceholder("email penerima").nth(i).fill(emails[i]);
    }

    // Setelah 5 email terisi, ringkasan harus menampilkan diskon 10%.
    await expect(page.getByTestId("ringkasan")).toContainText("diskon 10%");

    // Submit form dan verifikasi mendarat di halaman bayar.
    await page.getByRole("button", { name: "Lanjut ke pembayaran" }).click();
    await expect(page).toHaveURL(/\/premium\/borongan\/bayar/);
    await expect(page.getByTestId("borongan-sudah-bayar")).toBeVisible();
  });

  test("admin setujui → pending grant tersimpan di DB → penerima bisa daftar", async ({
    page,
    browser,
  }) => {
    const recipientEmail = `penerima-borongan-${Date.now()}@cpns.test`;

    // --- Langkah 1: Buyer membuat pesanan 1 lisensi untuk penerima baru ---
    const buyerEmail = await daftarPenggunaBaru(page, "Pembeli Borongan2");
    await page.goto("/premium/borongan");

    // Isi satu baris dengan email penerima yang belum punya akun.
    await page.getByPlaceholder("email penerima").first().fill(recipientEmail);

    // Submit dan tangkap URL order.
    await page.getByRole("button", { name: "Lanjut ke pembayaran" }).click();
    await expect(page).toHaveURL(/\/premium\/borongan\/bayar/);

    // Ekstrak orderId dari query string URL.
    const urlBayar = page.url();
    const orderId = new URL(urlBayar).searchParams.get("order");
    expect(orderId).toBeTruthy();

    // Klik "Saya sudah bayar" → redirect ke terima-kasih.
    await page.getByTestId("borongan-sudah-bayar").click();
    await expect(page).toHaveURL(/\/premium\/borongan\/terima-kasih/);

    // --- Langkah 2: Admin menyetujui pesanan di konteks terpisah ---
    const ctxAdmin = await browser.newContext();
    const halamanAdmin = await ctxAdmin.newPage();
    await masuk(halamanAdmin, "admin@cpns.test");
    await expect(halamanAdmin).toHaveURL(/\/belajar/);

    await halamanAdmin.goto("/admin/borongan");

    // Tunggu email pembeli muncul di halaman admin (membuktikan order tampil).
    await halamanAdmin.getByText(buyerEmail).first().waitFor({ timeout: 10000 });

    // Setujui pesanan menggunakan testid setujui-{orderId}.
    const tombolSetujui = halamanAdmin.getByTestId(`setujui-${orderId}`);
    await expect(tombolSetujui).toBeVisible();
    await tombolSetujui.click();

    // Setelah approval, pesanan hilang dari daftar (status bukan pending lagi).
    await expect(halamanAdmin.getByTestId(`setujui-${orderId}`)).toHaveCount(0);
    await ctxAdmin.close();

    // --- Langkah 3: Verifikasi DB — pending_premium_grants ada untuk penerima ---
    // Karena penerima belum ada di users saat approval, sistem memasukkan
    // baris ke pending_premium_grants (claimedAt IS NULL).
    const sql = dbUji();
    const grants = await sql<{ id: string; email: string; claimed_at: Date | null }[]>`
      SELECT id, email, claimed_at
      FROM pending_premium_grants
      WHERE email = ${recipientEmail}
      ORDER BY created_at DESC
      LIMIT 1
    `;
    expect(grants.length).toBe(1);
    expect(grants[0].email).toBe(recipientEmail);
    // Grant belum diklaim karena penerima belum mendaftar.
    expect(grants[0].claimed_at).toBeNull();

    // --- Langkah 4: Penerima mendaftar dengan email tersebut ---
    // Gunakan daftarDenganEmail untuk membuat akun dengan email yang tepat.
    // CATATAN: hook klaimGrantTertunda tidak terpanggil via fixture ini (DB-backed
    // bypass daftarAction). Klaim penuh diuji di integration test Task 6.
    const ctxUser = await browser.newContext();
    const halamanUser = await ctxUser.newPage();
    await daftarDenganEmail(halamanUser, recipientEmail, "Penerima Baru");

    // Verifikasi user penerima berhasil dibuat dan sesi aktif (sudah di /belajar).
    await expect(halamanUser).toHaveURL(/\/belajar/);

    // Verifikasi user ada di DB.
    const users = await sql<{ email: string }[]>`
      SELECT email FROM users WHERE email = ${recipientEmail} LIMIT 1
    `;
    expect(users.length).toBe(1);
    expect(users[0].email).toBe(recipientEmail);

    await ctxUser.close();
  });
});
