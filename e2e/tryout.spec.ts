import { expect, test } from "@playwright/test";
import { daftarPenggunaBaru, dbUji } from "./fixtures";

/** Label kunci (MCQ benar / TKP bobot 5) untuk soal tryout bernomor. */
async function kunciUntukAttempt(attemptId: string) {
  const sql = dbUji();
  const baris = await sql`
    SELECT tq.order_index, o.label
    FROM tryout_questions tq
    JOIN question_options o ON o.question_id = tq.question_id
    WHERE tq.attempt_id = ${attemptId}
      AND (o.is_correct = TRUE OR o.weight = 5)
    ORDER BY tq.order_index
  `;
  return new Map(
    baris.map((b) => [Number(b.order_index) + 1, b.label as string]),
  );
}

test.describe("simulasi SKD", () => {
  test("tombol navigasi bisa kembali, melewati soal, dan submit dari soal terakhir", async ({
    page,
  }) => {
    await daftarPenggunaBaru(page);
    await page.goto("/tryout");
    await page.getByTestId("mulai-tryout").click();

    await expect(page.getByTestId("tombol-kembali-tryout")).toBeDisabled();
    await expect(page.getByTestId("tombol-lanjut-tryout")).toContainText("Lewati");
    await page.getByTestId("tombol-lanjut-tryout").click();
    await expect(page.getByText("Soal 2 / 110")).toBeVisible();
    await expect(page.getByTestId("tombol-kembali-tryout")).toBeEnabled();

    await page.getByTestId("palet-110").click();
    await expect(page.getByTestId("tombol-submit-akhir")).toBeVisible();
    await page.getByTestId("tombol-submit-akhir").click();
    await expect(page.getByRole("dialog", { name: "Konfirmasi kumpulkan" })).toBeVisible();
  });

  test("mulai → jawab via palet → kumpulkan → hasil per kategori", async ({
    page,
  }) => {
    await daftarPenggunaBaru(page);

    await page.goto("/tryout");
    await page.getByTestId("mulai-tryout").click();
    await expect(page).toHaveURL(/\/tryout\/[0-9a-f-]+$/);

    const attemptId = page.url().split("/").pop()!;
    const kunci = await kunciUntukAttempt(attemptId);

    await expect(page.getByTestId("timer")).toBeVisible();
    await expect(page.getByTestId("soal-tryout")).toBeVisible();

    // Jawab benar soal 1–3 (TWK) langsung
    for (const nomor of [1, 2, 3]) {
      await page.getByTestId(`palet-${nomor}`).click();
      const label = kunci.get(nomor)!;
      await page
        .getByRole("radio")
        .filter({ hasText: new RegExp(`^${label}\\.`) })
        .click();
    }

    // Lompat ke soal TKP pertama (nomor 66) lewat palet
    await page.getByTestId("palet-66").click();
    await expect(page.getByText("Soal 66 / 110")).toBeVisible();
    const label66 = kunci.get(66)!;
    await page
      .getByRole("radio")
      .filter({ hasText: new RegExp(`^${label66}\\.`) })
      .click();

    // Palet menandai soal terjawab (4 hijau)
    await expect(
      page.locator('[data-testid^="palet-"].border-duo-green'),
    ).toHaveCount(4);

    // Kumpulkan lebih awal dengan konfirmasi
    await page.getByTestId("tombol-kumpulkan").click();
    await expect(page.getByText("4 dari 110 soal terjawab")).toBeVisible();
    await page.getByTestId("konfirmasi-kumpulkan").click();

    await expect(page).toHaveURL(/\/hasil$/);
    await expect(page.getByTestId("status-kelulusan")).toHaveText(
      "TIDAK LULUS",
    );
    // 3 TWK benar = 15; TKP 1 jawaban bobot 5 = 5; total 20
    await expect(page.getByTestId("hasil-twk")).toContainText("15");
    await expect(page.getByTestId("hasil-tkp")).toContainText("5");
    await expect(page.getByTestId("skor-total")).toHaveText("20");
  });

  test("review pembahasan tersedia setelah submit", async ({ page }) => {
    await daftarPenggunaBaru(page);

    await page.goto("/tryout");
    await page.getByTestId("mulai-tryout").click();
    await expect(page).toHaveURL(/\/tryout\/[0-9a-f-]+$/);

    await page.getByTestId("tombol-kumpulkan").click();
    await page.getByTestId("konfirmasi-kumpulkan").click();
    await expect(page).toHaveURL(/\/hasil$/);

    await page.getByRole("link", { name: "Lihat Pembahasan" }).click();
    // render review 110 soal bisa lambat saat worker paralel membebani server
    await expect(page).toHaveURL(/\/review$/, { timeout: 15_000 });
    await expect(page.getByText("Soal 1 ·")).toBeVisible();
    await expect(page.getByText("Pembahasan:").first()).toBeVisible();
  });

  test("snapshot soal kosong menampilkan fallback, bukan halaman rusak", async ({
    page,
  }) => {
    const email = await daftarPenggunaBaru(page);
    const sql = dbUji();
    // Attempt aktif tanpa satu pun tryout_questions (data tak konsisten)
    const [attempt] = await sql`
      INSERT INTO tryout_attempts (user_id, started_at, ends_at)
      SELECT id, NOW(), NOW() + INTERVAL '100 minutes'
      FROM users WHERE email = ${email}
      RETURNING id
    `;

    await page.goto(`/tryout/${attempt.id}`);
    // Alih-alih crash (hanya judul), tampil fallback yang jelas
    await expect(page.getByTestId("tryout-soal-kosong")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Soal gagal dimuat" }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Kembali ke Tryout" }).click();
    await expect(page).toHaveURL(/\/tryout$/);
  });

  test("riwayat tampil di halaman tryout", async ({ page }) => {
    await daftarPenggunaBaru(page);

    await page.goto("/tryout");
    await page.getByTestId("mulai-tryout").click();
    await expect(page).toHaveURL(/\/tryout\/[0-9a-f-]+$/);
    await page.getByTestId("tombol-kumpulkan").click();
    await page.getByTestId("konfirmasi-kumpulkan").click();
    await expect(page).toHaveURL(/\/hasil$/);

    await page.goto("/tryout");
    await expect(page.getByText("Riwayat")).toBeVisible();
    await expect(page.getByText("TIDAK LULUS").first()).toBeVisible();
  });
});
