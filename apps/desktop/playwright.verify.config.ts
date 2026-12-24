import { defineConfig, devices } from "@playwright/test";
import base from "./playwright.config";

// The e2e suite for agents checking their own work: its own port, never a
// server some other checkout left running, no network beyond this machine,
// and a screenshot of where each spec ended up.
const port = Number(process.env.VERIFY_PORT ?? 4440);
const url = `http://127.0.0.1:${port}`;

export default defineConfig({
  ...base,
  workers: 1,
  timeout: 60_000,
  outputDir: "test-results/verify",
  use: { ...base.use, baseURL: url, screenshot: "on" },
  webServer: {
    command: `pnpm exec vite --host 127.0.0.1 --port ${port} --strictPort`,
    url,
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: {
          executablePath: process.env.CHROME_BIN || undefined,
          args: ["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"],
        },
      },
    },
  ],
});
