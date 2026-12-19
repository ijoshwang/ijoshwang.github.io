import { expect, test } from "@playwright/test";

// Check the painted characters, so an empty or frozen overlay cannot pass.
function characterRows(canvas: HTMLCanvasElement) {
  const { width, height } = canvas;
  const pixels = canvas.getContext("2d")!.getImageData(0, 0, width, height).data;
  const green: number[] = [],
    purple: number[] = [],
    orange: number[] = [];
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3]! < 200) continue;
    const r = pixels[i]!,
      g = pixels[i + 1]!,
      b = pixels[i + 2]!;
    const y = Math.floor(i / 4 / width);
    if (g > r + 10 && g > b + 10) green.push(y);
    if (r > g + 10 && b > g + 10) purple.push(y);
    if (r > g + 40 && g > b + 30) orange.push(y);
  }
  return [green, purple, orange].map((ys) => ys.reduce((sum, y) => sum + y, 0) / ys.length);
}

for (const [width, height] of [
  [1440, 900],
  [390, 844],
] as const) {
  test.describe(`studio scroll at ${width}px`, () => {
    test.use({
      viewport: { width, height },
      reducedMotion: "no-preference",
      isMobile: width < 760,
    });

    for (const side of ["inside", "outside"]) {
      test(`three agents travel from ${side} to their workspaces and back`, async ({ page }) => {
        await page.goto("/");
        const home = page.locator("#home");
        if (side === "outside") {
          await page
            .getByRole("banner")
            .getByRole("button", { name: "Step outside", exact: true })
            .click();
          await expect(home).toHaveAttribute("data-side", "outside");
          await expect(home).toHaveAttribute("data-crossing", "false");
        }
        const journey = page.locator("canvas[data-journey]");
        const portraits = page.locator("[data-landing]:visible");
        const scroll = (fraction: number) =>
          home.evaluate(
            (el, f) =>
              scrollTo({ top: el.getBoundingClientRect().height * f, behavior: "instant" }),
            fraction,
          );
        await expect(journey).toBeHidden();
        await scroll(0.22);
        await expect(journey).toBeVisible();
        await expect(portraits).toHaveCount(0);
        const early = await journey.evaluate(characterRows);
        await scroll(0.66);
        await expect
          .poll(async () => {
            const late = await journey.evaluate(characterRows);
            return late.every((y, i) => y > early[i]! + 10);
          })
          .toBe(true);
        await scroll(1);
        await expect(journey).toBeHidden();
        await expect(portraits).toHaveCount(3);
        await scroll(0.22);
        await expect(journey).toBeVisible();
        await expect.poll(() => journey.evaluate(characterRows)).toEqual(early);
        await scroll(0);
        await expect(home).not.toHaveAttribute("data-departed");
        await expect(journey).toBeHidden();

        await scroll(0.5);
        await expect(journey).toBeVisible();
        await page.emulateMedia({ reducedMotion: "reduce" });
        await expect(journey).toBeHidden();
        await expect(portraits).toHaveCount(3);
      });
    }

    test("a two-second pause fades flights until the next scroll", async ({ page }) => {
      await page.clock.install();
      await page.goto("/");
      const opening = page.locator("canvas[data-journey]");
      const tour = page.locator("canvas[data-tour]");
      await expect(opening).toHaveAttribute("data-awaiting");
      await page.locator("#home").evaluate((node) => scrollTo(0, node.clientHeight / 2));
      await expect(opening).toBeVisible();
      await page.clock.fastForward(1700);
      await expect(opening).toHaveCSS("opacity", "1");
      await page.clock.fastForward(400);
      await expect(opening).toHaveCSS("opacity", "0");
      await page.setViewportSize({ width, height: height - 24 });
      await opening.evaluate(async (canvas) => {
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        await Promise.all(canvas.getAnimations().map((animation) => animation.finished));
      });
      await expect(opening).toHaveCSS("opacity", "0");
      await page.evaluate(() => scrollBy(0, -16));
      await expect(opening).toHaveCSS("opacity", "1");

      await page.evaluate(() =>
        scrollTo(0, document.documentElement.scrollHeight - innerHeight - 200),
      );
      await expect(tour).toBeVisible();
      await expect(tour).toHaveCSS("opacity", "1");
      await page.clock.fastForward(2100);
      await expect(tour).toHaveCSS("opacity", "0");
      await page.evaluate(() => scrollBy(0, 16));
      await expect(tour).toHaveCSS("opacity", "1");
    });

    test("only moving portraits fade in the pinned diagram", async ({ page }) => {
      await page.clock.install();
      await page.goto("/#starlab");
      await expect(page.locator('[data-stop="work"]')).toHaveAttribute("data-away");
      const portraits = page.locator("i[data-landing]:visible");
      const opacity = () =>
        portraits.evaluateAll((nodes) =>
          nodes.map((node) => getComputedStyle(node, "::before").opacity),
        );
      await expect(portraits).toHaveCount(3);
      const slider = page.getByRole("slider", { name: /Move files/ });
      await slider.evaluate((input: HTMLInputElement) => {
        input.value = "31";
        input.dispatchEvent(new Event("input"));
      });
      await expect
        .poll(() =>
          portraits.first().evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).m41),
        )
        .toBeGreaterThan(1);
      await page.clock.fastForward(2100);
      await expect.poll(opacity).toEqual(["0", "0", "0"]);
      await page.evaluate(() => scrollBy(0, -16));
      await expect.poll(opacity).toEqual(["1", "1", "1"]);

      await page.locator("#starlab").evaluate((node) => node.scrollIntoView());
      await expect(slider).toHaveValue("0");
      await page.clock.fastForward(2600);
      await expect.poll(opacity).toEqual(["1", "1", "1"]);
    });

    test("the trio stays put through small scrolls at each stop in both directions", async ({
      page,
    }) => {
      await page.goto("/");
      const opening = page.locator("canvas[data-journey]");
      const tour = page.locator("canvas[data-tour]");
      await expect(opening).toHaveAttribute("data-awaiting");
      const positions = await page.evaluate(() => {
        const header = document.querySelector("header")!.offsetHeight;
        const link = (node: Element) => scrollY + node.getBoundingClientRect().top - header;
        const diagram = document.getElementById("architecture")!;
        const start = link(diagram.parentElement!) - 12;
        const rack = link(diagram) - 12;
        const bank = document.querySelector('[data-stop="bank"]')!.getBoundingClientRect();
        return {
          hero: document.getElementById("home")!.offsetHeight * 0.1,
          desk: start + (rack - start) * 0.15,
          rack: rack + 85,
          bank:
            scrollY + bank.top + (bank.height - innerHeight) / 2 + (innerWidth > 760 ? 115 : 42),
          work: link(document.getElementById("work")!) + (innerWidth > 760 ? 55 : 22),
          footer: document.documentElement.scrollHeight - innerHeight - 60,
        };
      });
      const stops = Object.entries(positions);
      for (const [name, target] of [...stops, ...stops.slice(0, -1).toReversed()]) {
        await page.evaluate(async (y) => {
          scrollTo({ top: y, behavior: "instant" });
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
        }, target);
        await expect(opening, name).toBeHidden();
        await expect(tour, name).toBeHidden();
        if (name === "desk") {
          const shifts = await page
            .locator("[data-landing]")
            .evaluateAll((nodes) =>
              nodes.map((node) => new DOMMatrix(getComputedStyle(node).transform).m41),
            );
          expect(shifts).toEqual([0, 0, 0]);
        } else if (name !== "hero") {
          const group = page.locator(`[data-stop="${name}"]`);
          await expect(group).not.toHaveAttribute("data-away");
          await expect(group.locator("i[data-agent]").first()).toBeInViewport();
        }
      }
    });

    test("a direct link to the morning drawer continues through Work to the footer", async ({
      page,
    }) => {
      await page.goto("/#day");
      const tour = page.locator("canvas[data-tour]");
      await expect(page.locator('[data-stop="rack"]')).toHaveAttribute("data-away");
      await expect(page.locator('[data-stop="bank"]')).toBeInViewport();
      await expect(page.locator('[data-stop="bank"] i:visible')).toHaveCount(3);
      await page.locator("#work").evaluate((node) => node.scrollIntoView());
      await expect(page.locator('[data-stop="work"] i:visible')).toHaveCount(3);
      await page.evaluate(() =>
        scrollTo(0, document.documentElement.scrollHeight - innerHeight - 160),
      );
      await expect(tour).toBeVisible();
      expect((await tour.evaluate(characterRows)).every(Number.isFinite)).toBe(true);
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
      await expect(page.locator('[data-stop="footer"] i:visible')).toHaveCount(3);
      await expect(tour).toBeHidden();
    });

    test("the trio travels from the diagram through the full bank and Work to contact and back", async ({
      page,
    }) => {
      await page.goto("/");
      // The final moment fills the bank just as a complete autoplay does.
      await page.getByRole("button", { name: /^22:00/ }).click();
      await expect(page.locator("#day [data-note]")).toHaveCount(5);
      await page.locator('[data-stop="bank"]').evaluate(async (node) => {
        await Promise.all(node.getAnimations().map((animation) => animation.finished));
      });
      await page.locator("#architecture").evaluate((node) => node.scrollIntoView());
      await expect(page.getByRole("slider", { name: /Move files/ })).toHaveValue("100");

      const tour = page.locator("canvas[data-tour]");
      const trio = (stop: string) => page.locator(`[data-stop="${stop}"] i[data-agent]`);
      const center = (stop: string) =>
        trio(stop)
          .first()
          .evaluate((node) => {
            const rect = node.getBoundingClientRect();
            return scrollY + rect.top + (rect.height - innerHeight) / 2;
          });
      const scroll = (y: number) =>
        page.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
      const rack = await page.evaluate(() => scrollY);
      const bank = await center("bank");
      const work = await center("work");
      const footer = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      let from = rack;
      for (const [stop, to] of [
        ["bank", bank],
        ["work", work],
        ["footer", footer],
        ["work", work],
        ["bank", bank],
        ["rack", rack],
      ] as const) {
        await scroll((from + to) / 2);
        await expect(tour).toBeVisible();
        expect((await tour.evaluate(characterRows)).every(Number.isFinite), stop).toBe(true);
        await scroll(to);
        await expect(tour).toBeHidden();
        await expect(page.locator(`[data-stop="${stop}"]`)).not.toHaveAttribute("data-away");
        await expect(trio(stop).filter({ visible: true })).toHaveCount(3);
        await expect(trio(stop).first()).toBeInViewport();
        from = to;
      }

      await scroll((work + footer) / 2);
      await expect(tour).toBeVisible();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(tour).toBeHidden();
      await expect(trio("footer").filter({ visible: true })).toHaveCount(3);
    });
  });
}

test.describe("studio controls during the journey", () => {
  test.use({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "no-preference",
  });

  test("returning to a portrait after rotation keeps the opener in focus", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("canvas[data-journey]")).toHaveAttribute("data-awaiting");
    const target = page.getByRole("button", { name: /purple cube/ });
    await target.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.setViewportSize({ width: 568, height: 320 });
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(target).toBeInViewport();
    await expect(target).toBeFocused();
    await expect(page.locator("canvas[data-journey]")).toBeHidden();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: /orange triangle/ })).toBeFocused();
  });

  test("landscape connects the studio, unpinned workspaces and diagram", async ({ page }) => {
    await page.setViewportSize({ width: 568, height: 320 });
    await page.goto("/");
    const opening = page.locator("canvas[data-journey]");
    const tour = page.locator("canvas[data-tour]");
    await expect(opening).toHaveAttribute("data-awaiting");
    const [desk, rack] = await page.evaluate(() =>
      (["desk", "rack"] as const).map((stop) => {
        const rect = document
          .querySelector(`[data-stop="${stop}"] i[data-agent]`)!
          .getBoundingClientRect();
        return scrollY + rect.top + (rect.height - innerHeight) / 2;
      }),
    );
    const scroll = (y: number) => page.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
    await scroll(desk! * 0.65);
    await expect(opening).toBeVisible();
    expect((await opening.evaluate(characterRows)).every(Number.isFinite)).toBe(true);
    await scroll(desk! - 30);
    await expect(opening).toBeHidden();
    await expect(page.locator("[data-landing]:visible")).toHaveCount(3);
    await scroll((desk! + rack!) / 2);
    await expect(tour).toBeVisible();
    expect((await tour.evaluate(characterRows)).every(Number.isFinite)).toBe(true);
    await expect(page.locator("[data-landing]:visible")).toHaveCount(0);
    await page.locator("#architecture").evaluate((node) => node.scrollIntoView());
    await expect(page.locator('[data-stop="rack"]')).not.toHaveAttribute("data-away");
    await expect(tour).toBeHidden();
  });

  test("a missing sprite leaves the studio and all three workspace portraits intact", async ({
    page,
  }) => {
    await page.route("**/scene/green-journey.webp", (route) => route.abort());
    const failed = page.waitForEvent("requestfailed", (request) =>
      request.url().endsWith("green-journey.webp"),
    );
    await page.goto("/");
    await failed;
    await page.mouse.wheel(0, 220);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
    await expect(page.getByRole("button", { name: /green sphere/ })).toBeVisible();
    await expect(page.locator("[data-landing]:visible")).toHaveCount(3);
    await expect(page.locator("canvas[data-journey]")).toBeHidden();
    await expect(page.locator("canvas[data-tour]")).toBeHidden();
    await expect(page.locator("[data-stop][data-away]")).toHaveCount(0);
  });
});
