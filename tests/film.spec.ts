import { expect, test, type Page } from "@playwright/test";
import { reachContactFromAbout } from "./about";

const title = "The Joy of Building by Josh Wang";

// Chromium can reject the native window resize in full screen while still
// applying the requested layout viewport. Always check the actual dimensions.
async function resizeFullScreen(page: Page, size: { width: number; height: number }) {
  try {
    await page.setViewportSize(size);
  } catch (error) {
    if (
      !(error instanceof Error) ||
      !error.message.includes(
        "Browser.setWindowBounds): To resize minimized/maximized/fullscreen window",
      )
    )
      throw error;
  }
  await expect
    .poll(() => page.evaluate(() => ({ width: innerWidth, height: innerHeight })))
    .toEqual(size);
}

test("the standalone film serves all seven resources locally and waits for Play", async ({
  page,
  baseURL,
}) => {
  const requests = new Set<string>();
  page.on("request", (request) => requests.add(request.url()));
  await page.goto("/film/index.html");
  const play = page.getByRole("button", { name: "Play " + title });
  await expect(play).toBeVisible();
  await expect(play.locator(".by")).toBeVisible();
  const asset = (file: string) => new URL("/film/" + file, baseURL).href;
  expect(requests).not.toContain(asset("film.mp4"));
  await play.click();
  await expect(page.getByText("I studied industrial design,")).toBeVisible();
  expect(requests).toEqual(
    new Set(
      [
        "index.html",
        "film.js",
        "film.css",
        "captions.css",
        "poster.webp",
        "film.en.vtt",
        "film.mp4",
      ].map(asset),
    ),
  );
});

test("a reader can skip the same film in both viewpoints and copy the address", async ({
  page,
}) => {
  const films: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.endsWith("/film.mp4")) films.push(request.url());
  });
  // Exercise the success path without changing the computer's clipboard.
  await page.addInitScript(() => {
    let copied = "";
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText(text: string) {
          copied = text;
        },
        async readText() {
          return copied;
        },
      },
    });
  });
  await page.goto("/?via=a&via=b#about");
  await expect(page.locator("#about")).toBeFocused();
  const frame = page.getByTitle(title, { exact: true });
  const play = frame.contentFrame().getByRole("button", { name: "Play " + title });
  await expect(play.locator(".by")).toBeHidden();
  for (const view of ["Step outside", "Back inside"]) {
    await expect(frame).toBeInViewport();
    await play.hover();
    await play.focus();
    await expect(play).toBeFocused();
    await page.getByRole("banner").getByRole("button", { name: view }).click();
    await expect(page).toHaveURL("/?via=a&via=b#about");
  }
  await page.getByRole("link", { name: "Get in touch" }).click();
  await expect(page.locator("#contact")).toBeFocused();
  await expect(page).toHaveURL("/?via=a&via=b#contact");
  await page.getByRole("button", { name: "Copy email address" }).click();
  await expect(page.getByText("Copied", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("ijoshwang@gmail.com");
  expect(films).toEqual([]);
});

test("keyboard playback, captions, full screen and replay stay in About", async ({ page }) => {
  // The bio includes the first Notes link. Keep both the film and the next keyboard target visible.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/?ref=film#about");
  await expect(page.locator("#about")).toBeFocused();
  const film = page.getByTitle(title, { exact: true }).contentFrame();
  const button = (name: string) => film.getByRole("button", { name, exact: true });
  const position = film.getByRole("slider", { name: "Playback position" });
  const captions = button("English captions");
  const team = film.getByText("I started leading teams in 2013.");

  const contact = page.getByRole("link", { name: "Get in touch" });
  await expect(contact).toHaveAttribute("href", "/?ref=film#contact");
  await expect(button("Play " + title)).toBeVisible();
  await page.keyboard.press("Tab");
  const notes = page.locator("#about a[href^='/notes/']");
  await expect(notes).toHaveCount(3);
  for (const note of await notes.all()) {
    await expect(note).toBeFocused();
    await page.keyboard.press("Tab");
  }
  await expect(contact).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(button("Play " + title)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(button("Pause")).toBeFocused();
  await expect.poll(async () => Number(await position.inputValue())).toBeGreaterThan(0.5);
  await page.keyboard.press("Space");
  await expect(button("Play")).toBeFocused();

  // The range control advances by a tenth of the film with PageUp.
  await position.press("Home");
  for (let i = 0; i < 3; i++) await position.press("PageUp");
  await expect(team).toBeVisible();
  await page.keyboard.press("m");
  await expect(button("Unmute")).toBeVisible();
  await page.keyboard.press("m");
  await expect(button("Mute")).toBeVisible();
  await page.keyboard.press("c");
  await expect(captions).toHaveAttribute("aria-pressed", "false");
  await expect(team).toBeHidden();

  const viewport = page.viewportSize()!;
  const readingPosition = await page.evaluate(() => window.scrollY);
  await page.keyboard.press("f");
  await expect(button("Exit full screen")).toBeVisible();
  // A desktop window can grow in full screen without a change of orientation.
  const expanded = { width: 1440, height: 900 };
  await resizeFullScreen(page, expanded);
  await page.keyboard.press("f");
  await expect(button("Enter full screen")).toBeVisible();
  // Synchronize Playwright's cached size after leaving full screen. Otherwise
  // it can treat the restoration as a no-op and leave the wider viewport.
  await page.setViewportSize(expanded);
  await page.setViewportSize(viewport);
  await expect
    .poll(() => page.evaluate(() => ({ width: innerWidth, height: innerHeight })))
    .toEqual(viewport);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(readingPosition);
  await expect(captions).toHaveAttribute("aria-pressed", "false");
  await expect(position).toHaveValue("18");
  await page.keyboard.press("c");
  await expect(team).toBeVisible();

  await page.keyboard.press("Space");
  await expect(button("Pause")).toBeVisible();
  await position.press("End");
  await button("Replay").press("Enter");
  await expect(film.getByText("I studied industrial design,")).toBeVisible();
  await page.keyboard.press("Space");
  await button("Enter full screen").press("Tab");
  await expect(page.getByRole("link", { name: "ijoshwang@gmail.com" })).toBeFocused();
  await expect(page).toHaveURL("/?ref=film#about");
});

test.describe("phone playback", () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });

  test("rotation follows a film started at the footer without changing the address", async ({
    page,
  }) => {
    const portrait = { width: 390, height: 844 };
    const landscape = { width: 844, height: 390 };
    await page.setViewportSize(portrait);
    await page.goto("/?ref=watch#about");
    await expect(page.locator("#about")).toBeFocused();
    const frame = page.getByTitle(title, { exact: true });
    const film = frame.contentFrame();
    const play = film.getByRole("button", { name: "Play " + title });
    await expect(play).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(page).toHaveURL("/?ref=watch#contact");

    await play.tap();
    await expect(film.getByText("I studied industrial design,")).toBeVisible();
    await page.setViewportSize(landscape);
    await expect(frame).toBeInViewport({ ratio: 1 });
    await expect(page).toHaveURL("/?ref=watch#contact");

    await film.getByRole("button", { name: "Enter full screen" }).tap();
    const exit = film.getByRole("button", { name: "Exit full screen" });
    await expect(exit).toBeVisible();
    await resizeFullScreen(page, portrait);
    await exit.tap();
    await expect(film.getByRole("button", { name: "Enter full screen" })).toBeVisible();
    await page.setViewportSize(portrait);
    await expect(frame).toBeInViewport({ ratio: 1 });
    await expect(page).toHaveURL("/?ref=watch#contact");

    await reachContactFromAbout(page);
    await page.setViewportSize(landscape);
    await expect(page.locator("#contact")).toBeFocused();
    await expect(page.getByRole("link", { name: "ijoshwang@gmail.com" })).toBeInViewport();
  });

  test("leaving full screen after a turn restores About instead of the footer", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/?ref=watch#about");
    const frame = page.getByTitle(title, { exact: true });
    const film = frame.contentFrame();
    await film.getByRole("button", { name: "Play " + title }).tap();
    await film.getByRole("button", { name: "Enter full screen" }).tap();
    await expect(film.getByRole("button", { name: "Exit full screen" })).toBeVisible();
    await resizeFullScreen(page, { width: 844, height: 390 });
    await film.getByRole("button", { name: "Exit full screen" }).tap();
    await expect(film.getByRole("button", { name: "Enter full screen" })).toBeVisible();
    await expect(frame).toBeInViewport({ ratio: 1 });
    await expect(page).toHaveURL("/?ref=watch#about");
  });

  test("one tap plays inline and rotation keeps captions clear of the controls", async ({
    page,
  }) => {
    await page.goto("/?via=film&via=work#about");
    const frame = page.getByTitle(title, { exact: true });
    const film = frame.contentFrame();
    const opening = film.getByText("I studied industrial design,");
    await film.getByRole("button", { name: "Play " + title }).tap();
    await expect(opening).toBeVisible();
    await film.getByRole("button", { name: "Pause" }).tap();
    for (const viewport of [
      { width: 844, height: 390 },
      { width: 320, height: 568 },
    ]) {
      await page.setViewportSize(viewport);
      await expect(frame).toBeInViewport({ ratio: 1 });
      await expect(page).toHaveURL("/?via=film&via=work#about");
      const header = await page
        .getByRole("banner")
        .evaluate((node) => node.getBoundingClientRect().bottom);
      await expect(opening).toBeVisible();
      const picture = (await frame.boundingBox())!;
      const caption = (await opening.boundingBox())!;
      const controls = (await film
        .getByRole("group", { name: "Playback controls" })
        .boundingBox())!;
      expect(picture.y).toBeGreaterThanOrEqual(header);
      expect(Math.abs((picture.width * 9) / 16 - picture.height)).toBeLessThan(1);
      expect(Math.abs(caption.y + caption.height - picture.y - picture.height * 0.97)).toBeLessThan(
        1,
      );
      expect(controls.y + controls.height).toBeLessThan(caption.y);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
    }
    await film.getByRole("button", { name: "Play", exact: true }).tap();
    await expect(film.getByRole("button", { name: "Pause" })).toBeVisible();
  });
});

for (const mode of ["disabled", "rejected"] as const) {
  test("inline playback works when full screen is " + mode, async ({ page }) => {
    await page.addInitScript((availability) => {
      if (availability === "disabled") {
        Object.defineProperty(document, "fullscreenEnabled", { value: false });
      } else {
        Element.prototype.requestFullscreen = async () => {
          throw new TypeError("Full screen denied");
        };
      }
    }, mode);
    await page.goto("/#about");
    const film = page.getByTitle(title, { exact: true }).contentFrame();
    await film.getByRole("button", { name: "Play " + title }).click();
    await expect(film.getByText("I studied industrial design,")).toBeVisible();
    if (mode === "rejected") {
      await film.getByRole("button", { name: "Enter full screen" }).click();
    }
    const fullScreen = film.getByRole("button", { name: /full screen/ });
    await expect(fullScreen).toBeHidden();
    await page.keyboard.press("f");
    await film.getByRole("button", { name: "Pause" }).click();
    await expect(film.getByRole("button", { name: "Play", exact: true })).toBeVisible();
    await expect(fullScreen).toBeHidden();
    await expect(page).toHaveURL("/#about");
  });
}

test("a playback failure in full screen leaves the exit and recovery links available", async ({
  page,
}) => {
  const interrupt = Promise.withResolvers<void>();
  await page.route("**/film/film.mp4", async (route) => {
    await interrupt.promise;
    await route.abort();
  });
  await page.goto("/#about");
  const film = page.getByTitle(title, { exact: true }).contentFrame();
  await film.getByRole("button", { name: "Play " + title }).click();
  await film.getByRole("button", { name: "Enter full screen" }).click();
  const exit = film.getByRole("button", { name: "Exit full screen" });
  await expect(exit).toBeVisible();
  interrupt.resolve();
  await expect(film.getByRole("status")).toContainText("Playback interrupted");
  await expect(exit).toBeVisible();
  await expect(film.getByRole("button")).toHaveCount(1);
  await expect(film.getByRole("slider")).toHaveCount(0);
  await exit.click();
  await expect(film.getByRole("button")).toHaveCount(0);
  await expect(film.getByRole("link", { name: "read the captions" })).toBeVisible();
  await expect(page).toHaveURL("/#about");
});

for (const file of ["film.mp4", "film.en.vtt", "index.html"]) {
  test("losing " + file + " keeps the biography and contact available", async ({ page }) => {
    await page.route("**/film/" + file, (route) => route.abort());
    const failed = page.waitForEvent("requestfailed", (request) =>
      request.url().endsWith("/film/" + file),
    );
    await page.goto("/#about");
    const film = page.getByTitle(title, { exact: true }).contentFrame();
    if (file !== "index.html") await film.getByRole("button", { name: "Play " + title }).click();
    await failed;
    if (file === "film.mp4") {
      await expect(film.getByRole("status")).toContainText("Playback interrupted");
      await expect(film.getByRole("button")).toHaveCount(0);
      await expect(film.getByRole("slider")).toHaveCount(0);
      await expect(film.getByRole("link", { name: "Open the film" })).toHaveAttribute(
        "href",
        "film.mp4",
      );
      await expect(film.getByRole("link", { name: "read the captions" })).toHaveAttribute(
        "href",
        "film.en.vtt",
      );
    } else if (file === "film.en.vtt") {
      await expect(film.getByText("0:01")).toBeVisible();
      await expect(film.getByRole("button", { name: "English captions" })).toBeHidden();
      await film.getByRole("button", { name: "Pause" }).click();
    }
    await reachContactFromAbout(page);
  });
}
