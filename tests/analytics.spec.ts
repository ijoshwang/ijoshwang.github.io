import { expect, test } from "@playwright/test";
import { GA_MEASUREMENT_ID, SITE_URL } from "../src/domain/site-config";

test("does not load Google Analytics on local host", async ({ page }) => {
  const gaRequests: string[] = [];
  await page.route("https://www.googletagmanager.com/**", async (route) => {
    gaRequests.push(route.request().url());
    await route.fulfill({ status: 200, contentType: "application/javascript", body: "" });
  });
  await page.route("https://*.google-analytics.com/**", async (route) => {
    gaRequests.push(route.request().url());
    await route.fulfill({ status: 204, body: "" });
  });

  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
  await page.waitForLoadState("networkidle");

  expect(gaRequests).toEqual([]);
  await expect(page.locator("#_next-ga, #_next-ga-init")).toHaveCount(0);
});

test("loads Google Analytics on production host", async ({ page, baseURL }) => {
  if (!baseURL) {
    throw new Error("Playwright baseURL is required");
  }

  const gaRequests: string[] = [];
  await page.route("https://www.googletagmanager.com/**", async (route) => {
    gaRequests.push(route.request().url());
    await route.fulfill({ status: 200, contentType: "application/javascript", body: "" });
  });
  await page.route("https://*.google-analytics.com/**", async (route) => {
    gaRequests.push(route.request().url());
    await route.fulfill({ status: 204, body: "" });
  });
  await page.route(`${SITE_URL}/**`, async (route) => {
    const reqUrl = new URL(route.request().url());
    const targetUrl = new URL(reqUrl.pathname + reqUrl.search, baseURL).toString();
    const response = await route.fetch({ url: targetUrl });
    await route.fulfill({ response });
  });

  const expectedSrc = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  await page.goto(`${SITE_URL}/`);

  await expect(page.locator("#_next-ga-init")).toBeAttached();
  await expect(page.locator("#_next-ga")).toHaveAttribute("src", expectedSrc);
  await expect.poll(() => gaRequests).toContain(expectedSrc);
});
