import { defineConfig } from "@playwright/test";

const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:4146";

export default defineConfig({
  testDir: "./tests",
  preserveOutput: "failures-only",
  use: { baseURL, channel: process.env.PLAYWRIGHT_CHANNEL ?? "chrome", reducedMotion: "reduce" },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "sirv out --host 0.0.0.0 --port 4146 --quiet",
        url: baseURL,
        stderr: "ignore",
      },
});
