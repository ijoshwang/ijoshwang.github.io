import { expect, test } from "@playwright/test";

test("cards describe products in date order and restore focus without a card border", async ({
  page,
}) => {
  await page.goto("/#work");
  const cards = page.getByRole("region", { name: "Selected work" }).getByRole("link");
  await expect(cards).toHaveCount(4);
  for (const [index, [title, period]] of (
    [
      ["WebPilot", "2023–2024"],
      ["Survey Platform", "2021–2022"],
      ["Annotation Tools", "2019–2020"],
      ["Phone Launch Sites", "2016–2018"],
    ] as const
  ).entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAccessibleName(title);
    await expect(card.getByText(period, { exact: true })).toBeVisible();
    await expect(card.locator("p")).toHaveText(/^(?!I\b).+\.$/);
  }
  const pilot = cards.first();
  await pilot.press("Enter");
  const dialog = page.getByRole("dialog");
  const close = dialog.getByRole("button", { name: "Close project" });
  await expect(close).toBeFocused();
  await expect(close).toHaveCSS("outline-style", "none");
  await expect(close).toHaveCSS("border-top-width", "0px");
  await expect(
    dialog.getByRole("button", { name: /All work|Previous project|Next project/ }),
  ).toHaveCount(0);
  await close.press("Enter");
  await expect(pilot).toBeFocused();
  await expect(pilot).toHaveCSS("outline-style", "none");
  await expect(pilot.getByRole("heading")).toHaveCSS("text-decoration-line", "underline");
});

test("phone artwork reacts to hover only with motion enabled, without starting the piano", async ({
  page,
}) => {
  const audio: string[] = [];
  page.on("request", (req) => {
    if (req.url().endsWith(".mp3")) audio.push(req.url());
  });
  await page.goto("/#work");
  const card = page.getByRole("link", { name: "Phone Launch Sites" });
  const phones = card.locator("img");
  await expect(phones).toHaveCount(7);
  await card.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      phones.evaluateAll((images) =>
        images.every((image) => image instanceof HTMLImageElement && image.naturalWidth > 0),
      ),
    )
    .toBe(true);
  const shape = () =>
    phones.evaluateAll((images) => images.map((image) => getComputedStyle(image).transform));
  const still = await shape();
  await card.hover();
  expect(await shape()).toEqual(still);
  await page.mouse.move(0, 0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await card.hover();
  await expect.poll(shape).not.toEqual(still);
  expect(audio).toEqual([]);
});

test("editing, moving and comparing a survey preserves its latest answer", async ({ page }) => {
  await page.goto("/#survey-editor");
  const panel = page.getByRole("dialog");
  const option = panel.getByRole("textbox", { name: "Question 1, option 2" });
  await option.fill("Coffee");
  await option.press("Enter");
  const added = panel.getByRole("textbox", { name: "Question 1, option 3" });
  await expect(added).toBeFocused();
  await added.fill("Juice");
  await panel.getByRole("checkbox", { name: "Coffee" }).check();
  await panel.getByRole("checkbox", { name: "Juice" }).check();
  await panel.getByRole("button", { name: "Single choice" }).click();
  await expect(panel.getByRole("radio", { name: "Juice" })).toBeChecked();
  await panel.getByRole("button", { name: "Add question" }).click();
  await panel.getByRole("button", { name: "Move question 1 down" }).press("Enter");
  const block = panel.getByRole("group", { name: "Question 2", exact: true });
  await block.getByRole("button", { name: "Multiple choice" }).click();
  await panel.getByText("Why we replaced the old form").click();
  await panel.getByRole("button", { name: "Compare the two workflows" }).click();
  const back = panel.getByRole("button", { name: "Back to block editor" });
  await expect(back).toBeFocused();
  await back.press("Enter");
  await expect(block.getByRole("checkbox", { name: "Juice" })).toBeChecked();
  await expect(block.getByRole("checkbox", { name: "Coffee" })).not.toBeChecked();
});

test("the piano credits match the profile, Next keeps the cable, and slider keys move only the lens", async ({
  page,
  request,
}) => {
  const profile = await (await request.get("/profile.json")).json();
  const { piano } = profile.projects.find(
    (project: { slug: string }) => project.slug === "phone-launch",
  ).media;
  await page.goto("/#phone-launch");
  const panel = page.getByRole("dialog");
  await panel.getByText("My role and the design choice").click();
  await expect(panel.getByRole("link", { name: piano.name })).toHaveAttribute("href", piano.source);
  await expect(panel.getByRole("link", { name: piano.license })).toHaveAttribute(
    "href",
    piano.licenseUrl,
  );
  await expect(panel).toContainText(piano.credit);
  await expect(panel).toContainText(piano.modifications);
  const button = (name: string) => panel.getByRole("button", { name, exact: true });
  const modes = panel.getByRole("group", { name: "Phone launch views" });
  await expect(modes.getByRole("button")).toHaveCount(2);
  await expect(
    panel.getByRole("group", { name: "Interactive details" }).getByRole("button"),
  ).toHaveCount(3);
  await button("M1").click();
  await button("Lift lid").click();
  await button("Open cable flap").click();
  await button("Next").click();
  await expect(panel.getByRole("img", { name: /phone, cable/ })).toHaveAttribute(
    "src",
    /box-3.webp$/,
  );
  await button("T2").click();
  const slider = panel.getByRole("slider");
  await slider.press("Home");
  await slider.press("ArrowRight");
  await expect(slider).toHaveValue("1");
  await expect(panel.getByRole("img", { name: /charging port/ })).toHaveAttribute(
    "src",
    /t2-1.webp$/,
  );
  await expect(page).toHaveURL("/#phone-launch");
  await modes.getByRole("button", { name: "Launch Sites", exact: true }).click();
  const captureTabs = panel.getByRole("group", { name: "Public page captures" });
  await expect(captureTabs.getByRole("button")).toHaveCount(3);
  await expect(captureTabs.getByRole("button", { name: "Jianguo", exact: true })).toHaveCount(0);
  await expect(panel.locator(".launch-caption")).toHaveCount(0);
  for (const [tab, heading, detail] of [
    ["T2", "Smartisan T2", /narrow silhouette/],
    ["M1 / M1L", "Smartisan M1 / M1L", /last Design panel/],
    ["Jianguo Pro", "Jianguo Pro", /phone’s finish/],
  ] as const) {
    await captureTabs.getByRole("button", { name: tab, exact: true }).click();
    await expect(panel.getByRole("heading", { level: 2 })).toHaveText(heading);
    await expect(panel).toContainText(detail);
  }
  await modes.getByRole("button", { name: "Interactions", exact: true }).click();
  await button("M1").click();
  await expect(button("Close cable flap")).toBeVisible();
});

test("all eight resize handles preserve wheels and each photo has its own undo", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/#ai-annotation");
  const panel = page.getByRole("dialog");
  const box = panel.getByRole("img", { name: "Vehicle 1 box" });
  const wheel = panel.getByRole("img", { name: "Wheel 1 of vehicle 1" }).locator("circle").first();
  const undo = panel.getByRole("button", { name: "Undo last edit" });
  const geometry = () =>
    box.evaluate((node) => ["x", "y", "width", "height"].map((k) => node.getAttribute(k)));
  const centre = () => wheel.evaluate((node) => ["cx", "cy"].map((k) => node.getAttribute(k)));
  const initial = await geometry(),
    position = await centre();
  const grips = panel.getByRole("button", { name: /of vehicle 1. Arrow keys/ });
  await expect(grips).toHaveCount(8);
  for (const grip of await grips.all()) {
    const vertical = (await grip.getAttribute("aria-label"))?.match(/^(Top|Bottom) edge/);
    await grip.press(vertical ? "ArrowDown" : "ArrowRight");
    expect(await geometry()).not.toEqual(initial);
    expect(await centre()).toEqual(position);
    await undo.click();
    expect(await geometry()).toEqual(initial);
  }
  await grips.first().press("ArrowRight");
  const resized = await geometry();
  const taxi = panel.getByRole("button", { name: "Hong Kong taxi" });
  await taxi.click();
  await panel.getByRole("button", { name: "Clear drawing" }).click();
  const canvas = panel.getByRole("application");
  await canvas.press("Enter");
  await canvas.press("ArrowRight");
  await canvas.press("ArrowDown");
  await canvas.press("Enter");
  await canvas.press("v");
  await canvas.press("Enter");
  await expect(wheel).toHaveCount(1);
  await panel.getByRole("button", { name: "Blue sports car" }).click();
  expect(await geometry()).toEqual(resized);
  await undo.click();
  expect(await geometry()).toEqual(initial);
  await taxi.click();
  await expect(wheel).toHaveCount(1);
  await undo.click();
  await expect(wheel).toHaveCount(0);
  await expect(box).toHaveCount(1);
});
