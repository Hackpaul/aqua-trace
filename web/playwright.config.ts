import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  projects: [390, 1440].map((width) => ({
    name: String(width),
    use: { viewport: { width, height: 850 } },
  })),
  use: { baseURL: "http://127.0.0.1:4173" },
  webServer: {
    command: "node serve.mjs preview 4173",
    url: "http://127.0.0.1:4173",
  },
});
