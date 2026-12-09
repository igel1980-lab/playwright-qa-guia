const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.js/,
  use: {
    baseURL: 'http://localhost:4173',
    viewport: { width: 360, height: 740 },
    launchOptions: process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {},
  },
  webServer: {
    command: 'npx serve -l 4173 -n .',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
  },
});
