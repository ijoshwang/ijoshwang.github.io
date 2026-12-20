import { expect, test } from "@playwright/test";

for (const [path, section] of [
  ["projects", "work"],
  ["about", "about"],
] as const) {
  test(
    "the old /" + path + "/ route preserves the query and focuses its section",
    async ({ page }) => {
      await page.goto("/" + path + "/?via=a&via=b");
      await expect(page).toHaveURL("/?via=a&via=b#" + section);
      await expect(page.locator("#" + section)).toBeFocused();
    },
  );
}

test("initial hash navigation leaves focus on a link already reached in About", async ({
  page,
}) => {
  const scripts = Promise.withResolvers<void>();
  await page.route("**/_next/static/**/*.js", async (route) => {
    await scripts.promise;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  const contact = page.locator("#about a[href$='#contact']");
  // Simulate a fragment landing and the first Tab before the site initializes.
  await contact.evaluate((link) => {
    history.replaceState(history.state, "", "#about");
    document.getElementById("about")!.focus();
    link.focus();
  });
  scripts.resolve();
  await expect(
    page.locator("header nav a[href='#about'], header nav a[href='/#about']"),
  ).toHaveAttribute("aria-current", "location");
  await expect(contact).toBeFocused();
});

test("a cold About load can lose its poster before hydration and still offer contact", async ({
  page,
}) => {
  const scripts = Promise.withResolvers<void>();
  await page.route(/\.js$/, async (route) => {
    await scripts.promise;
    await route.continue();
  });
  await page.route("**/film/poster.webp", (route) => route.abort());
  const failed = page.waitForEvent("requestfailed", (req) =>
    req.url().endsWith("/film/poster.webp"),
  );
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.goto("/#about", { waitUntil: "commit" });
  const frame = page.getByTitle("The Joy of Building by Josh Wang");
  await frame.scrollIntoViewIfNeeded();
  await failed;
  scripts.resolve();
  const play = frame.contentFrame().getByRole("button", { name: /Play The Joy of Building/ });
  await expect(play).toBeVisible();
  await expect(play).toContainText("The Joy of Building");
  await expect(page.locator("#about")).toBeFocused();
  await page.getByRole("link", { name: "Get in touch" }).click();
  await page.getByRole("button", { name: "Copy email address" }).click();
  await expect(page.getByRole("link", { name: "open your email app" })).toHaveAttribute(
    "href",
    "mailto:ijoshwang@gmail.com",
  );
  expect(await page.evaluate(() => getSelection()?.toString())).toBe("ijoshwang@gmail.com");
});

test("direct history returns focus in view on a short phone with double text", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/#example-comet-context");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  await page.keyboard.press("Escape");
  const opener = page.getByRole("button", { name: /View Git files/ });
  await expect(opener).toBeFocused();
  await expect(opener).toBeInViewport({ ratio: 1 });
});

test("each portrait uses the working mobile artwork and keeps its opener in view after rotation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.route("**/scene/inside.webp", (route) => route.abort());
  await page.goto("/?via=mobile");
  for (const shape of ["green sphere", "orange triangle", "purple cube"]) {
    const target = page.getByRole("button", { name: new RegExp(shape) });
    await target.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Inside");
    await expect(dialog).toContainText("Outside");
    const images = dialog.locator("img");
    await expect(images).toHaveCount(2);
    await expect
      .poll(() =>
        images.evaluateAll((nodes) =>
          nodes.map((node) =>
            node instanceof HTMLImageElement && node.complete && node.naturalWidth
              ? new URL(node.currentSrc).pathname
              : "",
          ),
        ),
      )
      .toEqual(["/scene/inside-small.webp", "/scene/outside.webp"]);
    await page.goBack();
    await expect(target).toBeFocused();
    await page.goForward();
    await expect(dialog).toBeVisible();
    if (shape === "purple cube") await page.setViewportSize({ width: 568, height: 320 });
    await page.keyboard.press("Escape");
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport({ ratio: 1 });
  }
});

test("the outdoor star stays reachable beside enlarged text", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/");
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  await page.getByRole("button", { name: "Step outside", exact: true }).click();
  const star = page.getByRole("button", { name: /back through the star/ });
  await expect(star).toBeInViewport({ ratio: 1 });
  await star.click();
  await expect(page.getByRole("button", { name: /through the window/ })).toBeVisible();
});

test("a reflow under the gallery preserves the opening card's offset", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#work");
  const card = page.getByRole("link", { name: "Survey Platform" });
  await card.evaluate((node) => node.scrollIntoView());
  const top = () => card.evaluate((node) => node.getBoundingClientRect().top);
  const before = await top();
  await card.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("slider", { name: /Move files/, includeHidden: true })).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(card).toBeFocused();
  await expect.poll(async () => Math.abs((await top()) - before)).toBeLessThan(2);
});

test("a late artwork failure keeps the open comparison readable and dismissible", async ({
  page,
}) => {
  const outside = Promise.withResolvers<void>();
  await page.route("**/scene/outside*.webp", async (route) => {
    await outside.promise;
    await route.abort();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /green sphere/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  outside.resolve();
  await expect(page.locator("#compare-green-sphere")).toHaveCount(0);
  await expect(dialog).toContainText("Builds steps");
  await expect(dialog).toContainText("Looks for clues");
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL("/");
  await expect(page.locator("#opening-title")).toBeFocused();
});
