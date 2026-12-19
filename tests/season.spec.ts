import { expect, test } from "@playwright/test";

const start = new Date("2026-12-18T00:00:00+08:00");
const tree = "Light the agents’ Christmas tree";
test.use({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });

test("only Hong Kong December 18 through 26 includes a touch target and tab stop", async ({
  page,
}) => {
  for (const [arrival, visible] of [
    ["2026-12-17T23:59:59.999+08:00", false],
    ["2026-12-18T00:00:00+08:00", true],
    ["2026-12-26T23:59:59.999+08:00", true],
    ["2026-12-27T00:00:00+08:00", false],
  ] as const) {
    await page.clock.setFixedTime(new Date(arrival));
    await page.goto("/?via=season");
    await expect(page.getByRole("link", { name: "Skip to StarLab" })).toHaveAttribute(
      "href",
      "/?via=season#starlab",
    );
    const trigger = page.getByRole("button", { name: tree, includeHidden: true });
    await expect(trigger).toHaveCount(visible ? 1 : 0);
    if (!visible) continue;
    const bounds = (await trigger.boundingBox())!;
    const github = (await page
      .getByRole("banner")
      .getByRole("link", { name: "GitHub" })
      .boundingBox())!;
    expect(bounds).toMatchObject({ width: 44, height: 44 });
    expect(github.x + github.width).toBeLessThanOrEqual(bounds.x);
    await trigger.tap();
    await expect(trigger).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: "Mute Christmas bells" })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-pressed", "false");
    await page.getByRole("button", { name: "Step outside", exact: true }).tap();
    await page.locator("#work").evaluate((el) => el.scrollIntoView());
    await expect(trigger).toBeInViewport({ ratio: 1 });
    await trigger.tap();
    await expect(trigger).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Open menu" }).tap();
    await expect(trigger).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-pressed", "false");
    // Each date in this tab should exercise the same Inside-to-Outside change.
    await page.getByRole("button", { name: "Back inside", exact: true }).tap();
    await expect(page.getByRole("button", { name: "Step outside", exact: true })).toBeVisible();
  }
});

test("the silent fold and lit tree have no speaker button and support keyboard mute", async ({
  page,
}) => {
  await page.clock.install({ time: start });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    window.AudioContext = class extends AudioContext {
      constructor() {
        super();
        document.documentElement.dataset.sound = "started";
      }
    };
  });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: tree });
  const sound = page.locator("html");
  await expect(trigger).toBeVisible();
  await page.clock.fastForward(2300);
  await expect(trigger).toHaveAttribute("data-flat", "false");
  await expect(sound).not.toHaveAttribute("data-sound", "started");
  const speaker = page.getByRole("button", { name: /mute Christmas bells/i, includeHidden: true });
  await expect(speaker).toHaveCount(0);
  await trigger.focus();
  await expect(speaker).toHaveCount(0);
  await trigger.press("m");
  await trigger.press("Space");
  await expect(trigger).toHaveAttribute("aria-pressed", "true");
  await expect(sound).not.toHaveAttribute("data-sound", "started");
  await page.clock.fastForward(4000);
  await expect(trigger).toHaveAttribute("aria-pressed", "false");
  await trigger.press("m");
  await trigger.press("Enter");
  await expect(sound).toHaveAttribute("data-sound", "started");
  await expect(speaker).toHaveCount(0);
  await trigger.press("Enter");
  await expect(trigger).toHaveAttribute("aria-pressed", "false");
  await trigger.press("Enter");
  await page.getByRole("link", { name: "WebPilot", exact: true }).click();
  await expect(trigger).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-pressed", "false");
  await trigger.press("Enter");
  await expect(trigger).toHaveAttribute("aria-pressed", "true");
  await trigger.press("Escape");
  await expect(trigger).toHaveAttribute("aria-pressed", "false");
});

test("playing the About film suppresses the Christmas corner until playback pauses", async ({
  page,
}) => {
  await page.clock.setFixedTime(start);
  await page.goto("/#about");
  const trigger = page.getByRole("button", { name: tree });
  await expect(trigger).toBeVisible();
  const film = page.getByTitle("The Joy of Building by Josh Wang", { exact: true }).contentFrame();
  await film.getByRole("button", { name: "Play The Joy of Building by Josh Wang" }).tap();
  await expect(trigger).toBeHidden();
  await film.getByRole("button", { name: "Pause" }).tap();
  await expect(trigger).toBeVisible();
});
