import type { Profile } from "../src/domain/profile-schema";
import { expect, test, type Locator } from "@playwright/test";
import { reachContactFromAbout } from "./about";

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
  const survey = page.getByRole("link", { name: "Survey Platform" });
  await nav.getByRole("link", { name: "Work" }).click();
  await survey.click();
  await page.getByRole("textbox", { name: "Question 1 title" }).fill("Tea or coffee?");
  await page.keyboard.press("Escape");
  await expect(survey).toBeFocused();
  await nav.getByRole("link", { name: "About" }).click();
  const frame = page.getByTitle("The Joy of Building by Josh Wang");
  const poster = page.waitForResponse("**/film/poster.webp");
  await expect(frame.contentFrame().getByRole("button", { name: /Play The Joy/ })).toBeVisible();
  await page.getByRole("link", { name: "Get in touch" }).click();
  const mail = page.getByRole("link", { name: "ijoshwang@gmail.com" });
  await expect(mail).toBeInViewport();
  const before = await frame.boundingBox();
  artwork.resolve();
  await (await poster).finished();
  await page.waitForLoadState("load");
  await page.evaluate(
    () =>
      new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );
  expect(await frame.boundingBox()).toEqual(before);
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
      await page.locator("#day").scrollIntoViewIfNeeded();
      await expect(page.getByRole("region", { name: "Codex session for Snap" })).toContainText(
        "on your Mac",
      );
      await expect(page.getByRole("region", { name: "Gemini session for COMET" })).toContainText(
        "translates offline",
      );
      await choose("Work");

      const survey = page.getByRole("link", { name: "Survey Platform" });
      const question = page.getByRole("textbox", { name: "Question 1 title" });
      await activate(survey);
      await question.fill("Tea or coffee?");
      await question.press("ArrowLeft");
      await expect(page).toHaveURL("/?ref=reader#survey-editor");
      const close = dialog.getByRole("button", { name: "Close project" });
      await activate(close);
      await expect(survey).toBeFocused();
      const tools = page.getByRole("link", { name: "Annotation Tools" });
      await activate(tools);
      await expect(dialog).toHaveAccessibleName("Annotation Tools");
      await expect(dialog).toContainText("3D point clouds and audio");
      await activate(close);
      await expect(tools).toBeFocused();
      const phones = page.getByRole("link", { name: "Phone Launch Sites" });
      await activate(phones);
      await expect(dialog).toHaveAccessibleName("Jianguo");
      await expect(dialog).toContainText("2016–2018");
      await page.keyboard.press("Escape");
      await expect(phones).toBeFocused();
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
      await expect(page.locator("#about")).toBeFocused();
      const film = page.getByTitle("The Joy of Building by Josh Wang").contentFrame();
      await expect(film.getByRole("button", { name: /Play The Joy/ })).toBeVisible();
      await activate(page.getByRole("link", { name: "Get in touch" }));
      await expect(page).toHaveURL("/?ref=reader#contact");
      const footer = page.locator("#contact");
      await expect(footer.getByRole("link", { name: "ijoshwang@gmail.com" })).toHaveAttribute(
        "href",
        "mailto:ijoshwang@gmail.com",
      );
      await expect(footer.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
        "href",
        "https://www.linkedin.com/in/ijoshwang/",
      );
      await expect(footer.getByRole("link", { name: "GitHub" })).toHaveAttribute(
        "href",
        "https://github.com/ijoshwang",
      );
      expect(media).toEqual([]);
    });
  });
}

test("without images the stories stay readable and the survey still works", async ({ page }) => {
  await page.route(/\.(?:webp|svg|mp4|mp3|vtt)$/, (route) => route.abort());
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "Work" })
    .click();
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
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "About" })
    .click();
  await reachContactFromAbout(page);
});

test("all seven supporting images open from the exported profile and gallery", async ({
  page,
  request,
}) => {
  const { projects }: Profile = await (await request.get("/profile.json")).json();
  for (const [slug, group] of [
    ["phone-launch", "Public page captures"],
    ["ai-annotation", "Choose a photo"],
  ] as const) {
    const images = projects.find((project) => project.slug === slug)?.media?.gallery;
    expect(images).toHaveLength(slug === "phone-launch" ? 3 : 4);
    await page.goto("/#" + slug);
    const dialog = page.getByRole("dialog");
    if (slug === "phone-launch") await dialog.getByRole("button", { name: "Launch Sites" }).click();
    const choices = dialog.getByRole("group", { name: group });
    for (const { name, src } of images!) {
      await choices.getByRole("button", { name, exact: true }).click();
      const image = dialog.getByRole("img", {
        name: slug === "phone-launch" ? name + " launch page" : name,
        exact: true,
      });
      await expect(image).toHaveAttribute("src", src);
      await image.evaluate((node) => {
        if (!(node instanceof HTMLImageElement)) throw new Error("Expected a gallery image");
        return node.decode();
      });
    }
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

test("changing the viewpoint restyles the entire page and keeps Work in place", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/#work");
  const work = page.locator("#work");
  await expect(work).toBeInViewport();
  await page.evaluate(() => document.fonts.ready);
  const top = () => work.evaluate((section) => section.getBoundingClientRect().top);
  const initialTop = await top();
  const colors = () =>
    page
      .locator("#starlab, #work, #about, #contact")
      .evaluateAll((sections) =>
        sections.map((section) => getComputedStyle(section).backgroundColor),
      );
  const inside = await colors();
  expect(inside).toHaveLength(4);
  for (const outside of [true, false]) {
    const name = outside ? "Step outside" : "Back inside";
    await page.getByRole("banner").getByRole("button", { name }).click();
    const type = outside ? /outfit/i : /fraunces/i;
    await expect(page.locator("#work-heading")).toHaveCSS("font-family", type);
    await page.evaluate(() => document.fonts.ready);
    for (const selector of [
      "#starlab-title",
      "#day-title",
      "#title-webpilot",
      "#about-heading",
      "#contact a[href^='mailto']",
    ]) {
      await expect(page.locator(selector)).toHaveCSS("font-family", type);
    }
    const palette = await colors();
    expect(palette.map((color, i) => color !== inside[i])).toEqual(Array(4).fill(outside));
    await expect(page.locator("#about").getByTitle("The Joy of Building by Josh Wang")).toHaveCount(
      1,
    );
    expect(Math.abs((await top()) - initialTop)).toBeLessThan(2);
    await expect(page).toHaveURL("/#work");
  }
});

test("WebPilot keeps Tab inside both the collapsed and the expanded story", async ({ page }) => {
  await page.goto("/#webpilot");
  const dialog = page.getByRole("dialog");
  const close = dialog.getByRole("button", { name: "Close project" });
  const summary = dialog.getByText("My role and the design choice");
  const store = dialog.getByRole("link", { name: "Chrome Web Store" });
  await expect(close).toBeFocused();
  for (const last of [summary, store]) {
    await page.keyboard.press("Shift+Tab");
    await expect(last).toBeFocused();
    await expect(last).toBeInViewport();
    await page.keyboard.press("Tab");
    await expect(close).toBeFocused();
    if (last === summary) {
      await summary.press("Enter");
      await page.keyboard.press("Tab");
      await expect(dialog.getByRole("link", { name: "webpilot.ai" })).toBeFocused();
      await close.focus();
    }
  }
});

for (const [entry, alias, destination] of [
  ["day", "tools", "work"],
  ["architecture", "thinking", "starlab"],
] as const) {
  test(`legacy sections move focus from #${entry} to #${destination}`, async ({ page }) => {
    await page.goto(`/?ref=reader#${entry}`);
    await expect(page.locator("#" + entry)).toBeInViewport();
    await page.evaluate((hash) => {
      location.hash = hash;
    }, alias);
    const target = page.locator("#" + destination);
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    await expect(page).toHaveURL(`/?ref=reader#${destination}`);
  });
}

test("section links keep repeated query parameters when returning to the human view", async ({
  page,
}) => {
  const nav = page.getByRole("navigation", { name: "Primary" });
  const work = nav.getByRole("link", { name: "Work" });
  const search = "?ref=reader&ref=colleague&view=wide";
  await page.goto("/" + search);
  await expect(work).toHaveAttribute("href", `/${search}#work`);
  await page.goto(`/?surface=agent&${search.slice(1)}`);
  await expect(page.getByRole("region", { name: "Agent protocol view" })).toBeVisible();
  await expect(work).toHaveAttribute("href", `/${search}#work`);
  await work.click();
  await expect(page).toHaveURL(`/${search}#work`);
  await expect(page.locator("#work")).toBeFocused();
});

for (const [width, height] of [
  [390, 844],
  [1366, 665],
] as const) {
  test(`specific StarLab deep links stay in place between views at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    for (const name of ["day", "architecture"]) {
      const url = `/?r=a#${name}`;
      await page.goto(url);
      const anchor = page.locator("#" + name);
      await expect(anchor).toBeInViewport();
      const offset = () => anchor.evaluate((node) => node.getBoundingClientRect().top);
      const before = await offset();
      const toggle = page
        .getByRole("banner")
        .getByRole("button", { name: /Step outside|Back inside/ });
      for (const label of ["Back inside", "Step outside"]) {
        await toggle.click();
        await expect(toggle).toHaveAccessibleName(label);
        await expect(toggle).toBeFocused();
        await page.evaluate(
          () =>
            new Promise<void>((done) =>
              requestAnimationFrame(() => requestAnimationFrame(() => done())),
            ),
        );
        expect(new URL(page.url()).hash).toBe("#" + name);
        expect(Math.abs((await offset()) - before)).toBeLessThan(2);
      }
      await page.mouse.wheel(0, 80);
      await expect(page).toHaveURL("/?r=a#starlab");
    }
  });
}

test("keyboard selection keeps the agent and its result together at twice the text size", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/#architecture");
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  await page.evaluate(() => document.fonts.ready);
  const header = await page
    .getByRole("banner")
    .evaluate((node) => node.getBoundingClientRect().bottom);
  const agents = page.getByRole("group", { name: "Active agents" });
  for (const [name, action] of [
    ["Codex", /works on Snap/],
    ["Hermes", /waits for my approval/],
    ["Gemini", /journal and suggests/],
  ] as const) {
    const button = agents.getByRole("button", { name });
    await button.press("Enter");
    const result = page.getByText(action);
    await expect(result).toBeVisible();
    await expect(button).toBeFocused();
    for (const target of [result, button]) {
      const bounds = await target.boundingBox();
      expect.soft(bounds!.y, name).toBeGreaterThanOrEqual(header);
      expect.soft(bounds!.y + bounds!.height, name).toBeLessThanOrEqual(568);
    }
  }
});

test.describe("Jianguo touch controls", () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });

  test("vertical scroll stays silent and a horizontal sweep starts playback", async ({ page }) => {
    const audio: string[] = [];
    page.on("request", (request) => {
      if (request.url().endsWith(".mp3")) audio.push(request.url());
    });
    await page.goto("/#phone-launch");
    const keys = page.getByRole("group", { name: /Seven Jianguo phones/ }).getByRole("button");
    await expect(keys).toHaveCount(7);
    const center = async (index: number) => {
      const box = (await keys.nth(index).boundingBox())!;
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    };
    const session = await page.context().newCDPSession(page);
    const swipe = async (from: { x: number; y: number }, to: { x: number; y: number }) => {
      await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [from] });
      await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [to] });
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    const mid = await center(3);
    await swipe(mid, { x: mid.x + 2, y: mid.y - 90 });
    expect(audio).toEqual([]);
    await expect(page.getByRole("button", { name: "Piano off" })).toBeVisible();
    await swipe(await center(0), await center(6));
    await expect(page.getByRole("button", { name: "Stop melody" })).toBeVisible();
  });
});

test("scrolling to Work interrupts a crossing and updates the shareable link", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?ref=motion");
  const toggle = page.getByRole("button", { name: "Step outside", exact: true });
  await toggle.press("Enter");
  await expect(toggle).toBeDisabled();
  const work = page.locator("#work");
  await work.evaluate((section) => section.scrollIntoView({ behavior: "instant" }));
  await expect(page.getByRole("button", { name: "Back inside", exact: true })).toBeEnabled();
  await expect(work).toBeInViewport();
  await expect(page).toHaveURL("/?ref=motion#work");
  await expect(
    page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Work" }),
  ).toHaveAttribute("aria-current", "location");
});
