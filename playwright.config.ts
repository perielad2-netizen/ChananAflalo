import { readFileSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

try {
  for (const line of readFileSync(".env", "utf8").split("\n")) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
  }
} catch {
  // The environment may already be exported.
}

const baseURL = process.env.SITE_URL || "http://127.0.0.1:3000";
const testDatabaseUrl = process.env.TEST_DATABASE_URL || "";

function isolatedTestDatabase(url: string) {
  try {
    return new URL(url).pathname.replace(/^\//, "") === "chanan_aflalo_test";
  } catch {
    return false;
  }
}

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  use: { baseURL, locale: "he-IL", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: isolatedTestDatabase(testDatabaseUrl)
      ? "npx next start --hostname 127.0.0.1 --port 3000"
      : "node -e \"console.error('Set TEST_DATABASE_URL to the isolated test database before browser tests.'); process.exit(1)\"",
    url: "http://127.0.0.1:3000",
    env: { DATABASE_URL: testDatabaseUrl },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
