import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
export default defineConfig({
  testMatch: "**/*.pw.ts",
  timeout: 60000,
  use: {
    baseURL: "http://localhost:3172",
    launchOptions: {
      executablePath: existsSync("/usr/bin/chromium")
        ? "/usr/bin/chromium"
        : undefined,
    },
  },
  webServer: {
    command: "npm start",
    env: { PORT: "3172" },
    url: "http://localhost:3172/health",
  },
});
