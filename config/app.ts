import * as fs from 'node:fs';
import * as path from 'node:path';
import dotenv from 'dotenv';

/**
 * Loads `env/.env.{ENVIRONMENT}` when it exists, otherwise the committed
 * `env/.env.example`. The example holds the public demo values, so the suite
 * runs after `npm ci` with no local file.
 *
 * Usage: ENVIRONMENT=staging npx playwright test
 */
const environment = process.env.ENVIRONMENT ?? 'dev';
const envDir = path.join(__dirname, '..', 'env');
const environmentPath = path.join(envDir, `.env.${environment}`);
const examplePath = path.join(envDir, '.env.example');

dotenv.config({
    path: fs.existsSync(environmentPath) ? environmentPath : examplePath,
    quiet: true,
});

/**
 * Reads a required variable and fails loudly when it is missing, so a test
 * never navigates to `undefined`.
 * @param {string} name Environment variable name.
 * @returns {string} The value.
 */
const required = (name: string): string => {
    const value = process.env[name];
    if (!value) {
        throw new Error(
            `Missing ${name}. Copy env/.env.example to env/.env.${environment} and set it.`
        );
    }
    return value;
};

/** URL and account sources of truth for the suite. */
export const appConfig = {
    /** Frontend base URL; also the Playwright `baseURL`. */
    appUrl: required('APP_URL'),
    /** Backend the UI calls; used to identify its QUERY responses. */
    apiUrl: required('API_URL'),
    /** Demo customer e-mail. */
    email: required('APP_EMAIL'),
    /** Demo customer password. */
    password: required('APP_PASSWORD'),
} as const;
