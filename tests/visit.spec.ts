import { expect, test, type Locator } from "@playwright/test";

for (const entry of ["day", "architecture", "missing"]) {
  test(`scrolling from #${entry} keeps Work shareable`, async ({ page }) => {
    await page.goto(`/?ref=reader#${entry}`);
    const nav = page.getByRole("navigation", { name: "Primary" });
    if (entry !== "missing") {
      await expect(nav.getByRole("link", { name: "StarLab" })).toHaveAttribute(
        "aria-current",
        "location",
      );
      await expect(page.locator("#" + entry)).toBeInViewport();
      await expect(page).toHaveURL(`/?ref=reader#${entry}`);
    }
    const length = await page.evaluate(() => history.length);
    await page.locator("#work").evaluate((node) => node.scrollIntoView());
    await expect(page).toHaveURL("/?ref=reader#work");
    await expect(nav.getByRole("link", { name: "Work" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    expect(await page.evaluate(() => history.length)).toBe(length);
  });
}

test("agent names and day choices stay legible at twice the text size", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  await page.evaluate(() => document.fonts.ready);
  for (const name of ["Moments in the illustrated day", "Active agents"]) {
    const group = page.getByRole("group", { name });
    await expect(group.getByRole("button")).toHaveCount(5);
    // A word can break in the middle even when the entire page fits the viewport.
    const splitWords = await group.evaluate((element) => {
      const text = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      const split = [];
      while (text.nextNode()) {
        for (const word of text.currentNode.textContent!.matchAll(/\S+/g)) {
          range.setStart(text.currentNode, word.index);
          range.setEnd(text.currentNode, word.index + word[0].length);
          if (range.getClientRects().length > 1) split.push(word[0]);
        }
      }
      return split;
    });
    expect.soft(splitWords).toEqual([]);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("late artwork does not pull a reader back from contact to an earlier exhibit", async ({
  page,
}) => {
  const artwork = Promise.withResolvers<void>();
  await page.route(/\.webp$/, async (route) => {
    await artwork.promise;
    await route.continue();
  });
  await page.goto("/?ref=reader", { waitUntil: "domcontentloaded" });
  const nav = page.getByRole("navigation", { name: "Primary" });
  const survey = page.getByRole("link", { name: "Block-based survey editor" });
  await nav.getByRole("link", { name: "Work" }).click();
  await survey.click();
  await page.getByRole("textbox", { name: "Question 1 title" }).fill("Tea or coffee?");
  await page.keyboard.press("Escape");
  await expect(survey).toBeFocused();
  await nav.getByRole("link", { name: "About" }).click();
  await page.getByRole("link", { name: "Get in touch" }).click();
  const mail = page.getByRole("link", { name: "ijoshwang@gmail.com" });
  await expect(mail).toBeInViewport();
  artwork.resolve();
  await page.waitForLoadState("load");
  await page.evaluate(
    () =>
      new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );
  await expect(mail).toBeInViewport();
  await expect(page).toHaveURL("/?ref=reader#contact");
});

test("enlarged text leaves GitHub and the keyboard menu in reach", async ({ page }) => {
  await page.setViewportSize({ width: 810, height: 900 });
  await page.goto("/");
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  const banner = page.getByRole("banner");
  await expect(banner.getByRole("link", { name: "GitHub" })).toBeInViewport({ ratio: 1 });
  const menu = banner.getByRole("button", { name: "Open menu" });
  await menu.press("Enter");
  await expect(banner.getByRole("link", { name: "StarLab" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
});

for (const [width, height] of [
  [1440, 900],
  [1366, 665],
  [390, 844],
  [320, 568],
] as const) {
  const phone = width < 760;
  const activate = (element: Locator) => (phone ? element.tap() : element.click());
  test.describe(`${width} × ${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: phone, isMobile: phone });

    test("a file, two chats and an edited survey survive the change of view", async ({ page }) => {
      const nav = page.getByRole("navigation", { name: "Primary" });
      const choose = async (name: string) => {
        if (phone) await activate(page.getByRole("button", { name: "Open menu" }));
        await activate(nav.getByRole("link", { name }));
      };
      const media: string[] = [];
      page.on("request", (request) => {
        if (request.resourceType() === "media") media.push(request.url());
      });
      await page.goto("/?ref=reader");
      await choose("StarLab");
      const agents = page.getByRole("group", { name: "Active agents" });
      const codex = agents.getByRole("button", { name: "Codex" });
      await activate(codex);
      const files = page.getByRole("button", { name: /View Git files/ });
      await activate(files);
      const dialog = page.getByRole("dialog");
      await expect(dialog).toContainText("Earlier version");
      await page.goBack();
      await expect(files).toBeFocused();
      await page.goForward();
      await expect(dialog).toContainText("Current version");
      await page.keyboard.press("Escape");
      await expect(files).toBeFocused();
      await activate(page.getByRole("link", { name: "Watch both chats" }));
      await expect(page.getByRole("region", { name: "Codex session for Snap" })).toContainText(
        "on your Mac",
      );
      await expect(page.getByRole("region", { name: "Gemini session for COMET" })).toContainText(
        "translates offline",
      );
      await choose("Work");

      const survey = page.getByRole("link", { name: "Block-based survey editor" });
      const question = page.getByRole("textbox", { name: "Question 1 title" });
      await activate(survey);
      await question.fill("Tea or coffee?");
      await question.press("ArrowLeft");
      await expect(page).toHaveURL("/?ref=reader#survey-editor");
      await activate(dialog.getByRole("button", { name: /Next project, Smartisan/ }));
      await expect(dialog).toHaveAccessibleName("Jianguo");
      await page.keyboard.press("Escape");
      await expect(survey).toBeFocused();
      await activate(page.getByRole("button", { name: "Step outside", exact: true }));
      await expect(page.getByRole("button", { name: "Back inside", exact: true })).toBeVisible();
      await expect(codex).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByRole("button", { name: /^10:00/ })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await activate(survey);
      await expect(question).toHaveValue("Tea or coffee?");
      await page.keyboard.press("Escape");
      await expect(survey).toBeFocused();
      await choose("About");
      await activate(page.getByRole("link", { name: "Get in touch" }));
      await expect(page).toHaveURL("/?ref=reader#contact");
      await expect(page.getByRole("link", { name: "ijoshwang@gmail.com" })).toHaveAttribute(
        "href",
        "mailto:ijoshwang@gmail.com",
      );
      expect(media).toEqual([]);
    });
  });
}

test("without images the stories stay readable and the survey still works", async ({ page }) => {
  await page.route(/\.(?:webp|svg|mp4|mp3)$/, (route) => route.abort());
  await page.goto("/");
  await page.getByRole("link", { name: "Skip to work" }).click();
  const gallery = page.getByRole("region", { name: "Selected work" });
  const cards = gallery.getByRole("link");
  await expect(cards).toHaveCount(4);
  for (const card of await cards.all()) {
    const href = await card.getAttribute("href");
    await card.click();
    const panel = page.getByRole("dialog");
    if (href === "#survey-editor") {
      const question = panel.getByRole("textbox", { name: "Question 1 title" });
      await question.fill("Tea or coffee?");
      await expect(question).toHaveValue("Tea or coffee?");
    } else {
      await expect(
        panel.getByRole("status").filter({ hasText: "Preview unavailable" }),
      ).toBeVisible();
      await expect(
        panel
          .getByRole("paragraph")
          .filter({ hasText: /^I (led|built|brought)/ })
          .first(),
      ).toBeVisible();
    }
    await page.keyboard.press("Escape");
    await expect(card).toBeFocused();
  }
});

test("the Agent view presents both exported profiles", async ({ page, request }) => {
  await page.goto("/?surface=agent");
  for (const path of ["/llms.txt", "/profile.json"]) {
    await page.getByRole("tab", { name: path }).click();
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    await expect(page.getByRole("region", { name: "Agent protocol view" })).toContainText(
      await response.text(),
    );
  }
});
