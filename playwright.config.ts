import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3000";
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  use: {
    baseURL,
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH,
      args: ["--disable-gpu"],
    },
  },
  webServer: {
    command: "npm start",
    url: baseURL + "/api/requests",
    env: { DATABASE_URL: "", DATA_DIR: ":memory:" },
    reuseExistingServer: false,
    timeout: 90_000,
  },
});
