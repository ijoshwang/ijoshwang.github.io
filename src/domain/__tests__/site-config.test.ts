import { describe, expect, it } from "vitest";
import { isProductionAnalyticsHost } from "@/domain/site-config";

describe("isProductionAnalyticsHost", () => {
  it("allows only the production hostname regardless of case", () => {
    expect(isProductionAnalyticsHost("ijoshwang.github.io")).toBe(true);
    expect(isProductionAnalyticsHost("IJOSHWANG.GITHUB.IO")).toBe(true);
  });

  it("blocks local, LAN, spoofed, and empty hostnames", () => {
    for (const host of [
      "localhost",
      "127.0.0.1",
      "::1",
      "preview.local",
      "192.168.1.10",
      "evil-ijoshwang.github.io",
      "",
    ]) {
      expect(isProductionAnalyticsHost(host), `expected ${host} to be blocked`).toBe(false);
    }
  });
});
