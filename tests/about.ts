import { expect, type Page } from "@playwright/test";

export async function reachContactFromAbout(page: Page) {
  await expect(page.getByText(/^I turn complex workflows into/)).toBeVisible();
  await page.getByRole("link", { name: "Get in touch" }).click();
  await expect(page.locator("#contact")).toBeFocused();
  await expect(page.getByRole("link", { name: "ijoshwang@gmail.com" })).toBeInViewport();
}
