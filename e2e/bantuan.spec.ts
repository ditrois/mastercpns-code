import { expect, test } from "@playwright/test";

test("halaman bantuan menjelaskan fitur dan menyediakan saluran saran", async ({ page }) => {
  await page.goto("/bantuan");
  await expect(page.getByRole("heading", { name: "Ada yang ingin ditanyakan?" })).toBeVisible();
  await expect(page.getByText("Apa fungsi hati?")).toBeVisible();
  await expect(page.getByRole("link", { name: "Kirim Saran" })).toHaveAttribute("href", /^(https:\/\/|mailto:)/);
});
