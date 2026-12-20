import * as fs from 'node:fs';
import * as path from 'node:path';
import { StorageStatePaths } from '../../enums/app/app';

const tokenFile = path.join(
    __dirname,
    '..',
    '..',
    StorageStatePaths.API_ACCESS_TOKEN
);

/** Shape of the token file written by `tests/app/auth-api.setup.ts`. */
type TokenFile = {
    access_token: string;
};

/**
 * Writes the API access token to disk. The file is what crosses the worker
 * boundary: a `process.env` write is visible only inside the process that made
 * it, and Playwright runs each project in its own worker process.
 * @param {string} accessToken Bearer token from the login endpoint.
 * @returns {void}
 */
export function saveAccessToken(accessToken: string): void {
    const contents: TokenFile = { access_token: accessToken };
    fs.mkdirSync(path.dirname(tokenFile), { recursive: true });
    fs.writeFileSync(tokenFile, `${JSON.stringify(contents, null, 4)}\n`);
}

/**
 * Publishes the saved token as `process.env.ACCESS_TOKEN`. A missing file is
 * not an error: UI projects never mint one, and their specs do not send it.
 * @returns {void}
 */
export function loadUserAccessToken(): void {
    if (!fs.existsSync(tokenFile)) return;
    const contents = JSON.parse(
        fs.readFileSync(tokenFile, 'utf8')
    ) as TokenFile;
    process.env.ACCESS_TOKEN = contents.access_token;
}
