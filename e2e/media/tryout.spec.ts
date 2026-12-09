import { expect, test } from "@playwright/test";
import { daftarPenggunaBaru, dbUji } from "../fixtures";

// Media PR Fase 5 — GIF navigasi ujian + screenshot hasil
test("rekam navigasi ujian CAT dan hasil", async ({ page }) => {
  await daftarPenggunaBaru(page, "Budi");

  await page.goto("/tryout");
  await page.waitForTimeout(600);
  await page.getByTestId("mulai-tryout").click();
  await expect(page).toHaveURL(/\/tryout\/[0-9a-f-]+$/);
  const attemptId = page.url().split("/").pop()!;

  const sql = dbUji();
  const kunci = await sql`
    SELECT tq.order_index, o.label
    FROM tryout_questions tq
    JOIN question_options o ON o.question_id = tq.question_id
    WHERE tq.attempt_id = ${attemptId}
      AND (o.is_correct = TRUE OR o.weight = 5)
    ORDER BY tq.order_index
  `;
  const kunciMap = new Map(
    kunci.map((b) => [Number(b.order_index) + 1, b.label as string]),
  );

  await page.waitForTimeout(700);

  // Jawab beberapa soal + tandai ragu-ragu + lompat via palet
  for (const nomor of [1, 2]) {
    await page.getByTestId(`palet-${nomor}`).click();
    await page.waitForTimeout(500);
    await page
      .getByRole("radio")
      .filter({ hasText: new RegExp(`^${kunciMap.get(nomor)!}\\.`) })
      .click();
    await page.waitForTimeout(500);
  }
  await page.getByRole("button", { name: "🚩 Ragu-ragu" }).click();
  await page.waitForTimeout(400);
  await page.getByTestId("palet-66").click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: "docs/media/phase-5/ujian.png" });

  await page.getByTestId("tombol-kumpulkan").click();
  await page.waitForTimeout(600);
  await page.getByTestId("konfirmasi-kumpulkan").click();
  await expect(page).toHaveURL(/\/hasil$/);
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/media/phase-5/hasil.png" });
});
