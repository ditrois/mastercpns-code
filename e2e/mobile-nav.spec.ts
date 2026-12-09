import { expect, test } from "@playwright/test";
import { masuk } from "./fixtures";

test.describe("mobile navigasi", () => {
  test.use({ viewport: { width: 390, height: 844 } }); // iPhone 14

  test.beforeEach(async ({ page }) => {
    await masuk(page);
    await expect(page).toHaveURL(/\/belajar/);
  });

  test("bottom nav terlihat di mobile", async ({ page }) => {
    await expect(page.getByTestId("nav-premium").last()).toBeVisible();
    await expect(page.getByRole("link", { name: /Belajar/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Peringkat/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Profil/ })).toBeVisible();
  });

  test("header statistik tidak berdesakan atau meluber", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });

    const header = page.getByTestId("app-header");
    const logo = page.getByTestId("app-logo");
    await expect(logo).toBeVisible();
    await expect(logo).toHaveText("MasterCPNS");
    await expect(page.getByTestId("hud-hati")).toBeVisible();
    expect(
      await header.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  });

  test("hamburger membuka menu lalu menutup saat klik overlay", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Menu" }).click();
    await expect(page.getByRole("link", { name: "Latihan Kesalahan" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Bantuan & FAQ" })).toBeVisible();
    // Klik di luar menu
    await page.mouse.click(10, 10);
    await expect(
      page.getByRole("link", { name: "Latihan Kesalahan" }),
    ).not.toBeVisible();
  });
});
