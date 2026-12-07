const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests/browser',
  timeout: 30000,
  retries: 0,
  workers: 1,
  reporter: [['list'], ['html', {open:'never'}]],
  use: { browserName:'chromium', screenshot:'only-on-failure', trace:'retain-on-failure' },
  projects: [{name:'chromium',use:{browserName:'chromium'}},{name:'webkit',use:{browserName:'webkit'}},{name:'firefox',use:{browserName:'firefox'},testIgnore:'**/visual-review.spec.js'}],
  webServer: {command:'python3 -m http.server 8000 --bind 127.0.0.1',url:'http://127.0.0.1:8000/',reuseExistingServer:false}
});
