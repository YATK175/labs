import { defineConfig, devices } from "@playwright/test";

/**
 * Lab 8: POM + fixtures + reproducible Faker data.
 * The setup project creates both auth states before dependent projects run.
 */
export default defineConfig({
  testDir: "./tests",
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  outputDir: "test-results",
  use: {
    baseURL: "https://www.saucedemo.com",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    actionTimeout: 15_000,
  },
  projects: [
    {
      snapshotPathTemplate: "{testDir}/{testFilePath}-snapshots/{arg}{ext}",
      name: "setup",
      testMatch: /auth\.setup\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "chromium",
      testMatch: /.*\.spec\.ts/,
      testIgnore: /problem-user\.spec\.ts/,
      dependencies: ["setup"],
      use: {
        ...devices["Desktop Chrome"],
        storageState: ".auth/standard.json",
      },
    },
    {
      name: "problem-user",
      testMatch: /(?:problem-user|visual)\.spec\.ts$/,
      dependencies: ["setup"],
      use: {
        ...devices["Desktop Chrome"],
        storageState: ".auth/problem.json",
      },
    },
  ],
});
