import { execFileSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test } from "@playwright/test";
import type { Note } from "../src/domain/profile-schema";

const original: Note = {
  status: "published",
  slug: "sample-original",
  title: "Sample original",
  publishedOn: "2026-01-01",
  paragraphs: ["Original article text."],
  exhibit: "webpilot",
};
const notes: Note[] = [
  original,
  {
    ...original,
    slug: "sample-about",
    title: "Sample about",
    publishedOn: "2026-01-02",
    exhibit: undefined,
  },
  {
    ...original,
    slug: "sample-follow-up",
    title: "New perspective",
    publishedOn: "2026-01-03",
    followUpTo: original.slug,
  },
];

// Build the real routes in a private test directory. No flags or sample writing
// enter the application or its production export.
function buildNotes(root: string, count: number) {
  for (const path of [
    "src",
    "public",
    "package.json",
    "postcss.config.mjs",
    "tsconfig.json",
    "next.config.ts",
  ]) {
    cpSync(path, join(root, path), { recursive: true });
  }
  const profile = join(root, "src/domain/profile-data.ts");
  const source = readFileSync(profile, "utf8");
  const fixture = JSON.stringify(notes.slice(0, count));
  writeFileSync(
    profile,
    source.replace(
      "ProfileSchema.parse(rawProfile)",
      "ProfileSchema.parse({...rawProfile,notes:" + fixture + "})",
    ),
  );
  execFileSync(resolve("node_modules/.bin/next"), ["build"], {
    cwd: root,
    timeout: 90000,
    env: { ...process.env, FORCE_COLOR: "0" },
  });
  return join(root, "out");
}

const firstTitle = "Why I Started Building StarLab";
const firstSlug = "why-i-started-building-starlab";

const secondTitle = "How I Built StarLab";
const secondSlug = "how-i-built-starlab";

const thirdTitle = "What StarLab Looks Like Today";
const thirdSlug = "what-starlab-looks-like-today";

const cometTitle = "How to build a translation app";
const cometSlug = "how-to-build-a-translation-app";

test("the exported profile lists all published essays and excludes fixture articles", async ({
  request,
}) => {
  const { notes: exported } = await (await request.get("/profile.json")).json();
  expect(exported).toMatchObject([
    {
      slug: cometSlug,
      title: cometTitle,
      series: "Personal Software · 01",
      publishedOn: "2026-12-29",
    },
    { slug: thirdSlug, title: thirdTitle, followUpTo: secondSlug, publishedOn: "2026-12-20" },
    { slug: secondSlug, title: secondTitle, publishedOn: "2026-12-19", followUpTo: firstSlug },
    { slug: firstSlug, title: firstTitle, publishedOn: "2026-12-18" },
  ]);
  const text = await (await request.get("/llms.txt")).text();
  for (const slug of [cometSlug, thirdSlug, secondSlug, firstSlug]) {
    expect(text).toContain("/notes/" + slug + "/");
  }
  expect((await request.get("/notes/sample-original/")).status()).toBe(404);
});

for (const [width, height] of [
  [1366, 768],
  [390, 844],
] as const) {
  const phone = width === 390;
  test.describe("Notes at " + width + "px", () => {
    test.use({ viewport: { width, height }, isMobile: phone, hasTouch: phone });
    test("follow the series from the directory into the StarLab demo", async ({ page }) => {
      const query = "?via=series";
      const directory = "/notes/" + query;
      await page.goto(directory);
      await expect(page.locator("main ol time")).toHaveText([
        "December 29, 2026",
        "December 20, 2026",
        "December 19, 2026",
        "December 18, 2026",
      ]);
      const summary =
        "StarLab is where my agents work. Here’s how I use it across different agents and devices, and how it improves over time.";
      const third = page.getByRole("link", { name: thirdTitle, exact: true });
      await expect(third.locator("p")).toHaveText(summary);
      await page.getByRole("link", { name: /^Start .*series/i }).click();
      const navigation = page.getByRole("navigation", { name: "Series navigation" });
      for (const [index, slug] of [firstSlug, secondSlug, thirdSlug].entries()) {
        await expect(page).toHaveURL("/notes/" + slug + "/" + query);
        await expect(page.locator("article time")).toHaveText(
          "December " + (18 + index) + ", 2026",
        );
        const previous = navigation.getByRole("link").first();
        await expect(previous).toHaveAttribute(
          "href",
          [directory, "/notes/" + firstSlug + "/" + query, "/notes/" + secondSlug + "/" + query][
            index
          ]!,
        );
        await expect(previous).toHaveAccessibleName(["All Notes", firstTitle, secondTitle][index]!);
        await expect(navigation.getByRole("link", { name: "Back to top" })).toHaveAttribute(
          "href",
          "#top",
        );
        if (index === 2) {
          await expect(page.locator('meta[name="description"]')).toHaveAttribute(
            "content",
            summary,
          );
          await expect(page.locator(".intro p").nth(1)).toHaveText(
            "StarLab is a repository I use as my agents’ working environment.",
          );
          await expect(page.locator("article")).toContainText(
            "The next agent doesn’t need to start from scratch.",
          );
        }
        await navigation
          .getByRole("link", {
            name: [secondTitle, thirdTitle, "Explore StarLab"][index]!,
            exact: true,
          })
          .click();
      }
      await expect(page).toHaveURL("/" + query + "#starlab");
      await expect(page.locator("#starlab")).toBeInViewport();
      await expect(page.locator("#about a[href^='/notes/']")).toHaveCount(0);
      await expect(page.locator("#notes time")).toHaveText([
        "2026-12-29",
        "2026-12-20",
        "2026-12-19",
        "2026-12-18",
      ]);
    });

    test("read the COMET note and switch between lookup modes", async ({ page }) => {
      await page.goto("/notes/");
      const entry = page.getByRole("link", { name: cometTitle, exact: true });
      await expect(entry).toContainText("Personal Software · 01");
      if (phone) await entry.tap();
      else await entry.click();
      await expect(page).toHaveURL("/notes/" + cometSlug + "/");
      const article = page.locator("article");
      await expect(article.locator("h1")).toHaveText(cometTitle);
      await expect(article.locator("time")).toHaveText("December 29, 2026");

      const demo = article.locator("#comet-try");
      const word = demo.getByRole("button", { name: "Word", exact: true });
      const sentence = demo.getByRole("button", { name: "Sentence", exact: true });
      const translation = demo.locator(".ct-cn");
      await expect(word).toHaveAttribute("aria-pressed", "true");
      await expect(translation).toHaveText("快捷键");
      if (phone) await sentence.tap();
      else await sentence.click();
      await expect(sentence).toHaveAttribute("aria-pressed", "true");
      await expect(translation).toHaveText("查单词和翻译句子，我用的是同一个快捷键。");
      await sentence.press("Alt");
      await expect(translation).toHaveText("快捷键");

      await expect(article.locator("table:visible")).toHaveCount(3);
      for (const element of await article.locator("table, figure.comet-path").all()) {
        const bounds = await element.boundingBox();
        expect(bounds?.width).toBeGreaterThan(Math.min(600, width * 0.8));
        expect(bounds?.x).toBeGreaterThanOrEqual(0);
        expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
      }
      const miss = article.locator("#lookup-path [data-trace='miss']");
      await miss.click();
      await expect(miss).toHaveAttribute("aria-pressed", "true");
      await miss.press("Enter");
      await expect(miss).toHaveAttribute("aria-pressed", "false");
      const router = article.locator("#provider-path");
      await expect(router).toContainText("Sol · default");
      await expect(router).toContainText("Retry once on the same model");
      await expect(article.locator("#learn > p")).toHaveCount(4);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    });

    test("read the third essay and replay both review outcomes", async ({ page }) => {
      await page.goto("/notes/?via=notes");
      await page.getByRole("link", { name: thirdTitle, exact: true }).click();
      await expect(page).toHaveURL("/notes/" + thirdSlug + "/?via=notes");
      const article = page.locator("article");
      await expect(article.locator("h1")).toHaveText(thirdTitle);
      await expect(article.locator(".opening a")).toHaveText([
        "why I built StarLab",
        "how it evolved",
      ]);
      for (const slug of [firstSlug, secondSlug])
        await expect(
          article.locator('.opening a[href="/notes/' + slug + '/?via=notes"]'),
        ).toBeVisible();
      await expect(article.locator("figure.illustration")).toHaveCount(7);
      await expect(article.locator("#where-i-draw-the-line li")).toHaveCount(3);
      await expect(article.locator("#personal image")).toHaveAttribute(
        "href",
        "/scene/inside-small.webp",
      );
      await expect(article.locator("#closing p")).toHaveText(
        "The next agent doesn’t need to start from scratch.",
      );
      const review = article.locator("#nightly");
      const retry = review.locator(".drawing ." + (phone ? "phone" : "desk") + " .retry").first();
      await review.locator("[data-outcome=pass]").click();
      await expect(retry).toBeHidden();
      await review.locator("[data-outcome=revise]").click();
      await expect(retry).toBeVisible();
      const replay = review.getByRole("button", {
        name: "Replay the daily review",
        includeHidden: true,
      });
      await expect(replay).toBeHidden();
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await replay.click();
      await expect
        .poll(() => review.evaluate((el) => el.getAnimations({ subtree: true }).length))
        .toBeGreaterThan(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
    });
    test("read the second essay and copy each prompt in place", async ({ page }) => {
      const copied: string[] = [];
      await page.exposeFunction("recordPrompt", (text: string) => copied.push(text));
      await page.addInitScript(() => {
        Object.defineProperty(navigator, "clipboard", {
          value: { writeText: Reflect.get(window, "recordPrompt") },
        });
      });
      await page.goto("/notes/");
      await expect(page.locator("main h2")).toHaveText([
        cometTitle,
        thirdTitle,
        secondTitle,
        firstTitle,
      ]);
      await page.getByRole("link", { name: secondTitle, exact: true }).click();
      await expect(page).toHaveURL("/notes/" + secondSlug + "/");
      const article = page.locator("article");
      await expect(article.locator("h1")).toHaveText(secondTitle);
      await expect(article.locator("h2")).toHaveText([
        "Instructions",
        "Skills",
        "Memory",
        "Workspace",
        "Tools",
        "Bringing a new agent home",
      ]);
      await expect(article.locator("figure:visible")).toHaveCount(4);
      await expect(article.locator("pre:visible")).toHaveCount(5);
      await expect(article.locator(".opening")).toHaveText(
        "Whether I was using Codex or Antigravity, I’d open the same folder first. That’s how StarLab began.",
      );
      await expect(article.locator(".prompt .flag")).toHaveText(
        [
          "Organize my skills",
          "Create my profile",
          "Set up daily memory",
          "Update my project index",
          "Connect to Chrome",
          "Bring a new agent home",
        ].map((label) => "Prompt · " + label),
      );
      const quotes = article.locator("blockquote:visible");
      await expect(quotes).toHaveCount(6);
      await expect(article).toHaveAttribute("data-ready", "true");
      for (let i = 1; i <= 6; i++) {
        const button = article.getByRole("button", { name: "Copy prompt " + i });
        await button.click();
        await expect(button).toHaveText("Copied");
      }
      expect(copied).toEqual(await quotes.allTextContents());
      await expect(article.getByRole("link", { name: "how StarLab began" })).toHaveAttribute(
        "href",
        "/notes/" + firstSlug + "/",
      );
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    });
    test("read the illustrated essay from home and return to the directory", async ({ page }) => {
      const nav = page.getByRole("navigation", { name: "Primary" });
      const menu = page.getByRole("button", { name: "Open menu" });
      const directory = page.locator("header nav a", { hasText: "Notes" });
      const entry = page.getByRole("main").getByRole("link", { name: new RegExp(firstTitle) });
      const query = "?via=home";
      const url = "/notes/" + firstSlug + "/" + query;
      await page.goto("/" + query);
      await expect(page.locator("#notes a")).toHaveCount(4);
      await expect(directory).toHaveAttribute("href", "/notes/" + query);
      if (phone) await menu.tap();
      await expect(nav.getByRole("link")).toHaveText(["StarLab", "Work", "Notes", "About"]);
      await directory.click();
      await expect(page).toHaveURL("/notes/" + query);
      await expect(page.getByRole("heading", { level: 1, name: "Notes" })).toBeVisible();
      await expect(entry).toHaveAttribute("href", url);
      await expect(entry.locator("img")).toBeVisible();
      await expect(entry.locator("time")).toHaveText("December 18, 2026");
      await expect(entry).toContainText("6 min read");
      await expect(entry.locator("p")).toContainText("StarLab");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      const outside = page.getByRole("button", { name: "Step outside" });
      const inside = page.getByRole("button", { name: "Back inside" });
      await outside.click();
      await expect(inside).toBeVisible();
      await page.reload();
      await expect(inside).toBeVisible();
      if (phone) await entry.tap();
      else await entry.click();
      await expect(page).toHaveURL(url);
      await expect(page.getByRole("heading", { level: 1, name: firstTitle })).toBeVisible();
      await expect(inside).toBeVisible();
      await expect(page.locator("article time")).toHaveText("December 18, 2026");
      await expect(page.locator("article")).toContainText("6 min read");
      await expect(page.locator("figure.support")).toHaveCount(5);
      await expect(page.locator("figure.leaf")).toHaveCount(5);
      for (let i = 1; i <= 5; i++) {
        const stage = page.locator("#stage-" + i);
        await stage.scrollIntoViewIfNeeded();
        await expect(stage).toBeInViewport();
        await expect(stage.locator("figcaption")).toBeVisible();
      }
      if (phone) {
        const stage = page.locator("#stage-4");
        const dots = stage.locator("[data-at]");
        const drawing = stage.locator("svg.view:visible");
        await expect(dots).toHaveCount(5);
        const sizes = await dots.evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));
        expect(sizes.every((box) => box.width >= 44 && box.height >= 44)).toBe(true);
        const initial = await drawing.boundingBox();
        expect(initial!.height).toBeLessThan(width);
        await dots.first().tap();
        await expect(stage).toHaveAttribute("data-position", "0");
        expect((await drawing.boundingBox())!.height).toBeCloseTo(initial!.height, 1);
        await dots.nth(3).tap();
        await expect(stage).toHaveAttribute("data-position", "3");
      }
      const tree = page.locator("#stage-3");
      await tree.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
      const treeTop = () => tree.evaluate((node) => node.getBoundingClientRect().top);
      const before = await treeTop();
      await inside.click();
      await expect(outside).toBeVisible();
      await expect.poll(async () => Math.abs((await treeTop()) - before)).toBeLessThan(2);
      const closing = page.locator("#closing p");
      await closing.scrollIntoViewIfNeeded();
      expect(await closing.innerText()).toBe(
        "AI agents come and go.\nYour environment stays with you.",
      );
      await expect(page.getByRole("link", { name: /Back to top/ })).toBeVisible();
      await expect(page.getByRole("link", { name: secondTitle })).toHaveAttribute(
        "href",
        "/notes/" + secondSlug + "/" + query,
      );
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await page.goBack();
      await expect(entry).toBeFocused();
      await expect(entry).toHaveCSS("outline-style", "none");
      await expect(outside).toBeVisible();
      await entry.click();
      await expect(page).toHaveURL(url);
      await expect(directory).toHaveAttribute("href", "/notes/" + query);
      if (phone) await menu.tap();
      await directory.click();
      await expect(page).toHaveURL("/notes/" + query);
      await expect(entry).toBeVisible();
    });
  });
}

test("the header carries the same theme between home and Notes", async ({ page }) => {
  await page.goto("/");
  const inside = page.getByRole("button", { name: "Back inside", exact: true });
  const outside = page.getByRole("button", { name: "Step outside", exact: true });
  await outside.click();
  await expect(inside).toBeVisible();
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "Notes" })
    .click();
  await expect(page).toHaveURL("/notes/");
  await expect(inside).toBeVisible();
  await inside.click();
  await expect(outside).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL("/");
  await expect(outside).toBeVisible();
});

test("returning to the home Notes list preserves link focus and only shows the ring for keyboard readers", async ({
  page,
}) => {
  const read = page.locator("#notes a[href='/notes/" + firstSlug + "/']");
  await page.goto("/#notes");
  await expect(page.locator("#notes")).toBeFocused();
  await read.click();
  await expect(page).toHaveURL("/notes/" + firstSlug + "/");
  await page.goBack();
  await expect(read).toBeFocused();
  await expect(read).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(read).toBeFocused();
  await expect(read).toHaveCSS("outline-style", "solid");
  await read.press("Enter");
  await expect(page).toHaveURL("/notes/" + firstSlug + "/");
  await page.goBack();
  await expect(read).toBeFocused();
  await expect(read).toHaveCSS("outline-style", "solid");
});

test("replay and compare the inline decision trees without moving the following paragraph", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/notes/" + firstSlug + "/");
  const stage = page.locator("#stage-4");
  await stage.evaluate((element) =>
    element.scrollIntoView({ block: "start", behavior: "instant" }),
  );
  await expect(stage).toHaveAttribute("data-position", "3");
  const nextParagraph = () =>
    stage.evaluate((element) => element.nextElementSibling!.getBoundingClientRect().top + scrollY);
  const top = await nextParagraph();
  await stage.getByRole("button", { name: "Replay the change to A project index" }).click();
  await expect(stage).toHaveAttribute("data-position", /^2(\.|$)/);
  await expect(stage).toHaveAttribute("data-position", "3");
  const dot = stage.getByRole("button", { name: "View 04 · A project index" });
  await dot.press("ArrowLeft");
  await expect(stage).toHaveAttribute("data-position", "2");
  await expect(stage.locator("figcaption")).toContainText("my dot");
  await expect(stage.locator("svg.view:visible [data-draw=dotWindow]")).toHaveAttribute(
    "visibility",
    "visible",
  );
  await expect(stage.locator("svg.view:visible [data-draw=dotLabel]")).toContainText("my dot");
  expect(await nextParagraph()).toBeCloseTo(top, 1);
});

for (const count of [0, 2, 3]) {
  test(
    "context and direct article routes with " + count + " published Notes",
    async ({ page, baseURL }, info) => {
      test.setTimeout(120000);
      const dir = buildNotes(info.outputPath("site"), count);
      await page.route("**/*", async (route) => {
        const { origin, pathname } = new URL(route.request().url());
        if (origin !== new URL(baseURL!).origin) return route.abort();
        const path = pathname.endsWith("/") ? pathname + "index.html" : pathname;
        await route.fulfill({ path: join(dir, path) });
      });
      const query = "?via=a&via=b";
      const home = "/" + query;
      if (count === 0) {
        await page.goto(home);
        await expect(page.locator("#notes, nav a[href*='/notes/']")).toHaveCount(0);
        expect(existsSync(join(dir, "notes", "index.html"))).toBe(false);
        expect(JSON.parse(readFileSync(join(dir, "profile.json"), "utf8")).notes).toEqual([]);
        return;
      }
      const article = "/notes/sample-original/" + query;
      await page.goto(home + "#webpilot");
      const read = page.getByRole("link", { name: /Read “Sample original”/ });
      await expect(read).toHaveAttribute("href", article);
      await read.press("Enter");
      await expect(page).toHaveURL(article);
      await expect(page.getByRole("article")).toContainText("Original article text.");
      await page.goBack();
      await expect(read).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(page.locator("#card-webpilot")).toBeFocused();
      await expect(page.locator("#about a[href*='sample-about']")).toHaveCount(count === 2 ? 1 : 0);
      await expect(page.locator("#notes")).toHaveCount(count === 3 ? 1 : 0);
      const nav = page.getByRole("navigation", { name: "Primary" });
      const index = nav.getByRole("link", { name: "Notes" });
      await expect(index).toHaveAttribute("href", "/notes/" + query);
      if (count === 3) {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.getByRole("button", { name: "Open menu" }).press("Enter");
        await expect(nav.getByRole("link")).toHaveText(["StarLab", "Work", "Notes", "About"]);
        await expect(page.locator("#notes a")).toHaveCount(3);
        await index.press("Enter");
        await expect(page).toHaveURL("/notes/" + query);
        await expect(page.locator("main a[href^='/notes/sample-']")).toHaveCount(3);
      }
      await page.goto(article);
      await page.reload();
      await expect(page.getByRole("link", { name: "Explore WebPilot" })).toHaveAttribute(
        "href",
        home + "#webpilot",
      );
      if (count === 2) {
        await page.route("**/film/index.html", (route) => route.abort());
        const failed = page.waitForEvent("requestfailed", {
          predicate: (request) => request.url().endsWith("/film/index.html"),
          timeout: 5000,
        });
        await page.goto(home + "#about");
        await failed;
        const related = page.getByRole("link", { name: "Read “Sample about”" });
        await expect(related).toHaveAttribute("href", "/notes/sample-about/" + query);
        await related.press("Enter");
        await expect(page).toHaveURL("/notes/sample-about/" + query);
        await page.goBack();
        await expect(related).toBeFocused();
      }
      if (count === 3) {
        await page.getByRole("link", { name: "New perspective" }).click();
        await expect(page.getByRole("link", { name: "Sample original" })).toHaveAttribute(
          "href",
          article,
        );
      }
    },
  );
}
