import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference", viewport: { width: 1440, height: 900 } });

test("crossings load on intent, return by the star and leave the diagram reversible", async ({
  page,
}) => {
  const clips: string[] = [];
  page.on("request", (req) => {
    if (/desktop-(out|back)\.mp4$/.test(req.url())) clips.push(req.url());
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
