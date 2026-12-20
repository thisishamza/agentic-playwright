import { defineConfig, devices } from '@playwright/test';
import { appConfig } from './config/app';
import { StorageStatePaths } from './enums/app/app';

/**
 * Playwright Test configuration.
 * URLs and credentials come from `config/app.ts`, which reads `env/`.
 *
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
    testDir: './tests',

    /* Run test files in parallel */
    fullyParallel: true,

    /* Fail the build on CI if a test.only is committed */
    forbidOnly: !!process.env.CI,

    /* Retry on CI only */
    retries: process.env.CI ? 2 : 0,

    /* One worker on CI for stability */
    workers: process.env.CI ? 1 : undefined,

    /* Reporter configuration */
    reporter: process.env.CI
        ? [['list'], ['html', { open: 'never' }]]
        : [['list'], ['html', { open: 'on-failure' }]],

    /* Shared settings for all projects */
    use: {
        baseURL: appConfig.appUrl,

        /* The app under test exposes test ids via data-test attributes */
        testIdAttribute: 'data-test',

        actionTimeout: 10_000,
        navigationTimeout: 30_000,

        /* Failure artifacts */
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
    },

    /* Test timeout */
    timeout: 60_000,

    /* Expect timeout */
    expect: {
        timeout: 10_000,
    },

    projects: [
        /* API auth setup: mints the token over HTTP, no browser */
        {
            name: 'setup-api',
            testMatch: /auth-api\.setup\.ts$/,
        },

        /* UI auth setup: signs in through the browser and saves the storage state */
        {
            name: 'setup',
            testMatch: /auth\.setup\.ts$/,
        },

        /* API specs: request context only, no browser storage state */
        {
            name: 'api',
            testMatch: /[\\/]api[\\/].*\.spec\.ts$/,
            dependencies: ['setup-api'],
        },

        /* Anonymous UI specs and the pure helper checks. No auth dependency. */
        {
            name: 'chromium',
            testIgnore: [
                /[\\/]e2e[\\/].*\.spec\.ts$/,
                /[\\/]api[\\/].*\.spec\.ts$/,
            ],
            use: { ...devices['Desktop Chrome'] },
        },

        /* Authenticated journeys. The setup project runs first. */
        {
            name: 'chromium-e2e',
            testMatch: /[\\/]e2e[\\/].*\.spec\.ts$/,
            use: {
                ...devices['Desktop Chrome'],
                storageState: StorageStatePaths.APP,
            },
            dependencies: ['setup'],
        },
    ],
});
