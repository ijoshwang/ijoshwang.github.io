import { execFileSync } from "node:child_process";
import { cpSync, readFileSync, writeFileSync } from "node:fs";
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

test("the public build contains no sample Notes", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator("#notes, nav a[href$='#notes']")).toHaveCount(0);
  expect((await (await request.get("/profile.json")).json()).notes).toEqual([]);
  expect((await request.get("/notes/sample-original/")).status()).toBe(404);
});

for (const count of [1, 2, 3]) {
  test(
    "context and direct article routes with " +
      count +
      (count === 1 ? " published Note" : " published Notes"),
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
      await expect(page.locator("#about a[href*='sample-about']")).toHaveCount(count >= 2 ? 1 : 0);
      await expect(page.locator("#notes")).toHaveCount(count === 3 ? 1 : 0);
      const nav = page.getByRole("navigation", { name: "Primary" });
      const index = nav.getByRole("link", { name: "Notes" });
      await expect(index).toHaveCount(count === 3 ? 1 : 0);
      if (count === 3) {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.getByRole("button", { name: "Open menu" }).press("Enter");
        await expect(nav.getByRole("link")).toHaveText(["StarLab", "Work", "Notes", "About"]);
        await index.press("Enter");
        await expect(page.locator("#notes")).toBeFocused();
        await expect(page.locator("#notes a")).toHaveCount(3);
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
