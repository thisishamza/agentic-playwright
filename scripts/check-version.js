#!/usr/bin/env node
'use strict';

/**
 * Fails when the version is not consistent across the files that carry it.
 * Sources: VERSION (canonical), package.json, package-lock.json (root and
 * `packages[""]`), and the newest heading in CHANGELOG.md.
 * Fix with `npm run version:stamp` after editing VERSION.
 */

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const failures = [];

const version = read('VERSION').trim();
if (!/^\d+\.\d+\.\d+$/.test(version)) {
    failures.push(`VERSION is not semver: "${version}"`);
}

const pkg = JSON.parse(read('package.json'));
if (pkg.version !== version) {
    failures.push(`package.json is ${pkg.version}, VERSION is ${version}`);
}

if (fs.existsSync(path.join(root, 'package-lock.json'))) {
    const lock = JSON.parse(read('package-lock.json'));
    if (lock.version !== version) {
        failures.push(
            `package-lock.json is ${lock.version}, VERSION is ${version}`
        );
    }
    if (lock.packages?.['']?.version !== version) {
        failures.push(
            `package-lock.json packages[""] is ${lock.packages?.['']?.version}, VERSION is ${version}`
        );
    }
}

const changelog = read('CHANGELOG.md');
const first = /^## \[(\d+\.\d+\.\d+)\]/m.exec(changelog);
if (!first) {
    failures.push('CHANGELOG.md has no "## [x.y.z]" heading');
} else if (first[1] !== version) {
    failures.push(
        `CHANGELOG.md newest entry is ${first[1]}, VERSION is ${version}`
    );
}

if (failures.length) {
    console.error(failures.join('\n'));
    process.exit(1);
}

console.log(
    `version: ${version} is consistent across VERSION, package files and CHANGELOG`
);
