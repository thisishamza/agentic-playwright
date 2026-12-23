#!/usr/bin/env node
'use strict';

/**
 * Skills gate. Runs offline and adds no dependency.
 *
 * Gates:
 *   index    every skill folder is listed in AGENTS.md, and every listed
 *            skill has a folder
 *   shape    each SKILL.md has frontmatter whose name matches the folder,
 *            a description, a Critical rules section, and a line cap
 *   links    each relative reference/path in a skill file exists on disk
 *   budget   AGENTS.md stays short enough to be read in one pass
 *
 * Usage: node scripts/check-skills.js [index|shape|links|budget]
 * Exit 1 on the first gate with failures.
 */

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const skillDir = path.join(root, '.agents', 'skills');
const agentsPath = path.join(root, 'AGENTS.md');

const LIMITS = {
    agentsLines: 130,
    agentsWords: 1300,
    skillLines: 200,
};

const failures = [];
const pass = [];
const fail = (gate, message) => failures.push(`[${gate}] ${message}`);

const read = (file) => fs.readFileSync(file, 'utf8');

const listSkills = () =>
    fs.existsSync(skillDir)
        ? fs
              .readdirSync(skillDir, { withFileTypes: true })
              .filter((entry) => entry.isDirectory())
              .map((entry) => entry.name)
              .sort()
        : [];

const walk = (dir, base = dir) => {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...walk(full, base));
        else out.push(path.relative(base, full));
    }
    return out.sort();
};

const frontmatter = (text) => {
    const match = /^---\n([\s\S]*?)\n---\n/.exec(text);
    if (!match) return null;
    const fields = {};
    for (const line of match[1].split('\n')) {
        const pair = /^([a-zA-Z_-]+):\s*(.*)$/.exec(line);
        if (pair) fields[pair[1]] = pair[2].trim();
    }
    return fields;
};

function gateIndex() {
    const skills = listSkills();
    const agents = fs.existsSync(agentsPath) ? read(agentsPath) : '';

    // Rows of the Skills Index table: | `skill-name` | ... |
    const table = agents.split('## Skills Index')[1] || '';
    const listed = new Set(
        [...table.matchAll(/^\|\s*`([a-z0-9-]+)`/gm)].map((match) => match[1])
    );

    for (const name of skills) {
        if (!listed.has(name)) {
            fail('index', `AGENTS.md Skills Index does not list "${name}"`);
        }
    }
    for (const name of listed) {
        if (!skills.includes(name)) {
            fail(
                'index',
                `AGENTS.md lists "${name}", which has no skill folder`
            );
        }
    }

    pass.push(`index: ${skills.length} skills listed in AGENTS.md`);
}

function gateShape() {
    for (const name of listSkills()) {
        const file = path.join(skillDir, name, 'SKILL.md');
        if (!fs.existsSync(file)) {
            fail('shape', `"${name}" has no SKILL.md`);
            continue;
        }

        const text = read(file);
        const fields = frontmatter(text);

        if (!fields) {
            fail('shape', `"${name}/SKILL.md" has no frontmatter`);
        } else {
            if (fields.name !== name) {
                fail(
                    'shape',
                    `"${name}/SKILL.md" frontmatter name is "${fields.name}"`
                );
            }
            if (!fields.description || fields.description.length < 40) {
                fail(
                    'shape',
                    `"${name}/SKILL.md" needs a description of 40+ characters`
                );
            }
        }

        if (!/^## Critical rules$/m.test(text)) {
            fail(
                'shape',
                `"${name}/SKILL.md" has no "## Critical rules" section`
            );
        }

        const lines = text.trimEnd().split('\n').length;
        if (lines > LIMITS.skillLines) {
            fail(
                'shape',
                `"${name}/SKILL.md" is ${lines} lines (limit ${LIMITS.skillLines})`
            );
        }
    }

    pass.push('shape: frontmatter, rules section and size checked');
}

function gateLinks() {
    const skills = listSkills();

    for (const name of skills) {
        const dir = path.join(skillDir, name);
        for (const file of walk(dir)) {
            if (!file.endsWith('.md')) continue;
            const text = read(path.join(dir, file));

            // Backticked relative paths, e.g. `references/x.md` or
            // `.agents/skills/add-test/SKILL.md`.
            const relative = [
                ...text.matchAll(/`((?:\.{0,2}\/)?[\w./-]+\.md)`/g),
            ].map((match) => match[1]);

            for (const reference of relative) {
                // A path may be relative to the skill file or to the repo root
                // (`AGENTS.md`, `.agents/skills/...`).
                const fromSkill = path.resolve(
                    path.dirname(path.join(dir, file)),
                    reference
                );
                const fromRoot = path.join(
                    root,
                    reference.replace(/^\.\//, '')
                );
                if (!fs.existsSync(fromSkill) && !fs.existsSync(fromRoot)) {
                    fail(
                        'links',
                        `"${name}/${file}" points to a missing file: ${reference}`
                    );
                }
            }

            // Sibling-skill links: ../<skill>/SKILL.md
            for (const match of text.matchAll(
                /\.\.\/([a-z0-9-]+)\/SKILL\.md/g
            )) {
                if (!skills.includes(match[1])) {
                    fail(
                        'links',
                        `"${name}/${file}" points to a missing skill: ${match[1]}`
                    );
                }
            }
        }
    }

    pass.push('links: relative skill references resolve');
}

function gateBudget() {
    const text = read(agentsPath);
    const lines = text.trimEnd().split('\n').length;
    const words = text.trim().split(/\s+/).length;

    if (lines > LIMITS.agentsLines) {
        fail(
            'budget',
            `AGENTS.md is ${lines} lines (limit ${LIMITS.agentsLines})`
        );
    }
    if (words > LIMITS.agentsWords) {
        fail(
            'budget',
            `AGENTS.md is ${words} words (limit ${LIMITS.agentsWords})`
        );
    }

    pass.push(`budget: AGENTS.md is ${lines} lines / ${words} words`);
}

const gates = {
    index: gateIndex,
    shape: gateShape,
    links: gateLinks,
    budget: gateBudget,
};

const requested = process.argv.slice(2);
const names = requested.length ? requested : Object.keys(gates);

for (const name of names) {
    if (!gates[name]) {
        console.error(
            `Unknown gate "${name}". Use: ${Object.keys(gates).join(', ')}`
        );
        process.exit(1);
    }
    gates[name]();
}

if (failures.length) {
    console.error(failures.join('\n'));
    console.error(`\n${failures.length} skills check failure(s).`);
    process.exit(1);
}

console.log(pass.join('\n'));
