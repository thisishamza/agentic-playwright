---
name: explore-page
description: Explore a requested Toolshop page and report verified locator candidates without modifying project code or running tests.
---

# Explore a page

Use `../playwright-mcp/SKILL.md` to select an available browser tool or an explicit exploration script.

## Critical rules

- **Inspect the real page.** Report only states you saw, not states you expect.
- **No project edits and no test runs.** Exploration returns evidence, not code.
- **Copy text exactly.** A trimmed or guessed string is a broken locator later.
- **Name the ambiguity.** If two elements match, say so instead of picking one.
- **Report a blocked browser honestly**, with the gap, not an invented table.

Resolve relative URLs against https://practicesoftwaretesting.com. Inspect the actual page and authenticate only if required. Do not assume viewing a cart requires login.

Collect stable `data-test` hooks, roles and accessible names, uniqueness, and relevant feedback states. Do not submit successful orders or other consequential mutations merely to enumerate a page.

Record the error class when a page misbehaves: a missing hook on a 404 or fallback page usually means the environment or data changed (for example a regenerated product ID), not that the selector is wrong. Distinguish a TimeoutError (operation never completed), a missing element (locator or data issue), and HTTP 4xx/5xx (data or environment) in the evidence table.

Return a compact table: purpose, candidate locator, evidence, ambiguity or limitation. Copy observed text exactly and distinguish inspected states from uninspected states.

Do not edit project files or run application tests. If both browser paths are blocked, report the evidence gap instead of inventing a table.
