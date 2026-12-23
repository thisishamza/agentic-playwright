#!/usr/bin/env node
'use strict';

/**
 * Copies the version from VERSION into package.json and package-lock.json.
 * Run it after editing VERSION: `npm run version:stamp`.
 * package-lock.json is rewritten as JSON so the diff stays readable.
 */

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const version = fs.readFileSync(path.join(root, 'VERSION'), 'utf8').trim();

if (!/^\d+\.\d+\.\d+$/.test(version)) {
    console.error(
        `VERSION must be a semver value like 1.2.3, found "${version}"`
    );
    process.exit(1);
}

const stamp = (file, update) => {
    const full = path.join(root, file);
    if (!fs.existsSync(full)) return;
    const data = JSON.parse(fs.readFileSync(full, 'utf8'));
    update(data);
    fs.writeFileSync(full, `${JSON.stringify(data, null, 4)}\n`);
    console.log(`${file}: ${version}`);
};

stamp('package.json', (data) => {
    data.version = version;
});

stamp('package-lock.json', (data) => {
    data.version = version;
    if (data.packages && data.packages['']) {
        data.packages[''].version = version;
    }
});
