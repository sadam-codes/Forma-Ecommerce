import { defineConfig } from "@playwright/test";

const port = Number(process.env.PLAYWRIGHT_PORT || 4189);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./test",
  fullyParallel: true,
  use: {
    baseURL,
    channel: "chrome",
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  webServer: {
    command: `npm run dev -- --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`,
    url: baseURL,
  },
});
