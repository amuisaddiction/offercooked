const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  testDir: "./e2e",
  workers: 1,
  timeout: 45000,
  use: { baseURL: "http://127.0.0.1:4173", reducedMotion: "reduce" },
  webServer: [
    {
      command:
        (process.env.PYTHON_BIN ||
          require("path").normalize(
            process.platform === "win32"
              ? ".venv/Scripts/python.exe"
              : ".venv/bin/python",
          )) + " -m uvicorn backend.main:app",
      port: 8000,
      env: {
        DATABASE_URL: "sqlite:///./browser-" + Date.now() + ".db",
        LM_STUDIO_BASE_URL: "http://127.0.0.1:1/v1",
      },
    },
    { command: "npm run preview -- --host 127.0.0.1", port: 4173 },
  ],
});
