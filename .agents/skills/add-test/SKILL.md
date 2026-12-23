---
name: add-test
description: Add a focused Toolshop Playwright test or journey using the existing page objects and fixtures. Use when implementation of a new test is requested.
---

# Add a test

Follow `AGENTS.md` and the user's execution restrictions. A walkthrough request does not authorize implementation.

## Critical rules

- **Inspect before you write.** No locator or wait without live DOM evidence.
- **Reuse before you extend.** Page objects and fixtures first; add a fixture only when it is missing.
- **One focused change.** State the behaviour, then write the smallest test that proves it.
- **Never weaken an assertion** to turn a real failure green.
- **Report what you ran.** Two green runs, the commands, and any gap.

1. State the expected behaviour, pages involved, authentication needs, and cleanup. Ask only about choices that materially affect coverage.
2. Read the relevant spec, page objects, `fixtures/pom/test-options.ts`, and `playwright.config.ts`.
3. Use `../playwright-mcp/SKILL.md` to inspect the live DOM and relevant requests before creating selectors or waits. Gather feedback states only within authorized scope.
4. Reuse existing page objects; extend them only as needed. Follow `../selectors/SKILL.md` and `../page-objects/SKILL.md` for locator/action changes.
5. If adding a page object, register it in `fixtures/pom/page-object-fixture.ts`; if the test needs an authenticated start, put it under `tests/app/e2e/` so the `chromium-e2e` project supplies the storage state. See `../fixtures/SKILL.md`.
6. Write focused assertions per `../test-standards/SKILL.md`. Read prices from the DOM, and clean up the test's own mutated state.
7. Review the diff. Run `npm run typecheck` and `npm run lint`, then run the affected file with `--workers=1 --retries=0`, then repeat it. Do not run if the user deferred tests; provide the exact command instead.
8. Explain changes, locator evidence, assertions, and verification limitations in your reply.

When a new test fails during verification, classify the error type before changing it: a TimeoutError means a wait or selector problem, an assertion mismatch means the value or locator is wrong, a TypeError means a broken page-object or fixture contract, and HTTP 4xx/5xx usually means environment or data changed (for example a regenerated product ID). Do not weaken the assertion to turn a real failure green.

Two passing runs provide evidence, not proof that a test cannot flake. Keep the change small enough to explain.
