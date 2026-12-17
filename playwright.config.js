const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './tests/smoke',
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 1 : 0,
    workers: process.env.CI ? 2 : undefined,
    reporter: process.env.CI
        ? [['github'], ['html', { open: 'never' }]]
        : [['list']],
    use: {
        baseURL: 'http://127.0.0.1:4173',
        trace: 'on-first-retry',
        // Route mocks only see requests the page makes itself; the offline test turns the worker back on.
        serviceWorkers: 'block'
    },
    webServer: {
        command: 'node scripts/serve-static.js',
        url: 'http://127.0.0.1:4173/index.html',
        timeout: 120_000,
        reuseExistingServer: !process.env.CI
    },
    projects: [
        ...[
            ['firefox', 'Desktop Firefox'],
            ['webkit', 'Desktop Safari'],
            ['mobile-chromium', 'Pixel 7'],
            ['mobile-webkit', 'iPhone 13']
        ].map(([name, device]) => ({ name, testMatch: /(?:runner-controls|home-discovery|planned-courses|language-courses|motion)\.spec\.js/, use: { ...devices[device] } })),
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] }
        }
    ]
});

