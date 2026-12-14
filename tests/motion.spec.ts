import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference", viewport: { width: 1440, height: 900 } });

test("crossings load on intent, return by the star and leave the diagram reversible", async ({
  page,
}) => {
  const clips: string[] = [];
  page.on("request", (req) => {
    if (/(?:desktop-out|desktop-back|film)\.mp4$/.test(req.url())) clips.push(req.url());
  });
  await page.goto("/");
  expect(clips).toEqual([]);
  await page.getByRole("button", { name: /through the window/ }).press("Enter");
  const star = page.getByRole("button", { name: /back through the star/ });
  await expect(star).toBeEnabled({ timeout: 6500 });
  await star.press("Enter");
  await expect(page.getByRole("button", { name: /through the window/ })).toBeEnabled({
    timeout: 6500,
  });
  expect(clips.some((url) => url.endsWith("desktop-out.mp4"))).toBe(true);
  expect(clips.some((url) => url.endsWith("desktop-back.mp4"))).toBe(true);
  expect(clips.some((url) => url.endsWith("/film.mp4"))).toBe(false);
  await page.locator("#architecture").evaluate((node) => node.scrollIntoView());
  const slider = page.getByRole("slider", { name: /Move files/ });
  await expect(slider).toHaveValue("100");
  await page.mouse.move(100, 500);
  await page.mouse.wheel(0, -460);
  await expect.poll(async () => Number(await slider.inputValue())).toBeLessThan(80);
  await slider.press("End");
  await expect(page.getByRole("button", { name: "After", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("dragging down beside the workspaces keeps the slider under the pointer", async ({ page }) => {
  await page.goto("/#starlab");
  const slider = page.getByRole("slider", { name: /Move files/ });
  await expect(slider).toHaveAttribute("aria-orientation", "vertical");
  const workspaces = page.getByRole("group", { name: "Example workspaces" });
  const diagram = (await workspaces.boundingBox())!;
  const track = (await slider.boundingBox())!;
  expect(track.x).toBeGreaterThan(diagram.x + diagram.width);
  expect(track.height).toBeGreaterThan(track.width);
  const x = track.x + track.width / 2;
  await page.mouse.move(x, track.y + 8);
  await page.mouse.down();
  await page.mouse.move(x, track.y + track.height / 4);
  await expect.poll(async () => Number(await slider.inputValue())).toBeGreaterThan(10);
  await page.mouse.move(x, track.y + track.height / 2);
  expect(Math.abs(Number(await slider.inputValue()) - 50)).toBeLessThan(3);
  await page.mouse.move(x, track.y + track.height - 2);
  await page.mouse.up();
  await expect(slider).toHaveValue("100");
  await expect(page.getByRole("button", { name: "After", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test.describe("touch comparison", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("a short swipe on the vertical track advances only part of the story", async ({ page }) => {
    await page.goto("/#starlab");
    const slider = page.getByRole("slider", { name: /Move files/ });
    await expect(slider).toBeInViewport({ ratio: 1 });
    const { x, y, width, height } = (await slider.boundingBox())!;
    const session = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove", offset: number) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: [{ x: x + width / 2, y: y + offset }],
      });
    await touch("touchStart", 8);
    await touch("touchMove", height * 0.2);
    await expect.poll(async () => Number(await slider.inputValue())).toBeGreaterThan(10);
    expect(Math.abs((await slider.boundingBox())!.y - y)).toBeLessThan(2);
    await touch("touchMove", height * 0.35);
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect.poll(async () => Math.abs(Number(await slider.inputValue()) - 35)).toBeLessThan(4);
  });
});

test("the day pauses, plays all five moments once, replays and stops offscreen", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/#day");
  const pause = page.getByRole("button", { name: "Pause day playback" });
  const play = page.getByRole("button", { name: "Play the day", exact: true });
  const selected = page
    .getByRole("group", { name: "Moments in the illustrated day" })
    .getByRole("button", { pressed: true });
  await expect(pause).toBeVisible();
  await pause.click();
  await expect(play).toBeVisible();
  await page.clock.fastForward(8000);
  await expect(selected).toHaveAccessibleName(/^07:30/);
  await play.click();
  for (const time of ["08:15", "10:00", "17:30", "22:00"]) {
    await expect(pause).toBeVisible();
    await page.clock.fastForward(7000);
    await expect(selected).toHaveAccessibleName(new RegExp("^" + time));
  }
  await page.clock.fastForward(7000);
  const replay = page.getByRole("button", { name: "Replay the day" });
  await expect(replay).toBeVisible();
  await replay.click();
  await expect(selected).toHaveAccessibleName(/^07:30/);
  await page.locator("#work").evaluate((node) => node.scrollIntoView());
  await expect(play).toBeVisible();
  await page.locator("#day").evaluate((node) => node.scrollIntoView());
  await page.clock.fastForward(8000);
  await expect(play).toBeVisible();
  await expect(selected).toHaveAccessibleName(/^07:30/);
});
