import { expect, test } from "@playwright/test";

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
