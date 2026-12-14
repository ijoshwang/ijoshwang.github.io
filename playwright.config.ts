import { defineConfig } from "@playwright/test";

const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:4146";

export default defineConfig({
  testDir: "./tests",
  preserveOutput: "failures-only",
  use: { baseURL, channel: process.env.PLAYWRIGHT_CHANNEL ?? "chrome", reducedMotion: "reduce" },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "python3 -m http.server 4146 --bind 0.0.0.0 --directory out",
        url: baseURL,
        stderr: "ignore",
      },
});
