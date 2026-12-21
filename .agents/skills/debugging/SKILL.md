---
name: debugging
description: Playwright test debugging for this Toolshop suite — read the failure message first, classify (test code / test data / product), pick the right tool (UI Mode / Trace Viewer / Inspector / MCP re-explore), reproduce locally, fix at the root cause without weakening assertions, and escalate genuine product issues as a written report. Use whenever a test fails, is flaky, or behaves unexpectedly.
---

# Debugging

## Critical rules

- **Read the failure message first.** Playwright names the failing locator, assertion type, timeout, and source line. Skim before doing anything else.
- **A TypeScript error is a test defect, not a product bug.** Run `npm run typecheck` and `npm run lint` before you re-run the test.
- **Never suppress a failure to make it green.** Don't loosen an assertion, don't add `waitForTimeout`, don't `try/catch` around `expect(...)`, don't `.first()` a strict-mode violation. If it's genuinely a product bug, `test.fail()` or `test.skip()` with a `// FIXME` comment and a written issue report.
- **Classify before fixing.** Every failure is one of: (a) test code (wrong locator, wrong wait, wrong assertion), (b) test data or shared-environment interference (Toolshop demo reset, another user changed state), (c) product behaviour (real bug or validation gap). The fix location differs for each.
- **UI Mode first.** `npm run test:ui` is the fastest feedback loop — timeline, live locator picker, DOM snapshots per step. Reach for it before adding `console.log`.
- **Re-explore with MCP when a locator misses.** Toolshop's DOM changes across resets. Do not "fix" a locator from memory — snapshot the page again (`.agents/skills/playwright-mcp/SKILL.md`).
- **Re-run 3–5 times before declaring a flake fixed.** One green run after a change is not proof.
- **Never commit `test.only(...)`** — `forbidOnly` in CI catches it, but so should you.

## Capture defaults (from `playwright.config.ts`)

| Artifact | Default | Where |
|----------|---------|-------|
| Trace | `retain-on-failure` | `test-results/<test-id>/trace.zip` |
| Screenshot | `only-on-failure` | `test-results/<test-id>/test-failed-*.png` |
| Video | `retain-on-failure` | `test-results/<test-id>/video.webm` |
| HTML report | `on-failure` locally | `playwright-report/index.html` |

Failed local runs retain a trace even with `retries: 0`. To retain traces for a
successful debug run too, add `--trace on`:

```bash
npx playwright test tests/app/e2e/checkout.spec.ts --trace on --workers=1 --retries=0
```

## npm scripts

| Command | Use for |
|---------|---------|
| `npm run test:ui` | Interactive UI Mode — default first choice |
| `npm run test:debug` | Playwright Inspector — breakpoint stepping |
| `npm run test:headed` | Watch the browser do it (animation / focus / hover issues) |
| `npm run report` | Open the last HTML report |
| `npx playwright show-trace <path>` | Open a specific trace zip |

## Phase 1 — Read the failure message

Playwright's error tells you:

1. Which test failed (file, line, title)
2. The exact assertion or action that failed and received vs expected
3. Call stack — the source line of the assertion
4. Snippet of related code

Most failures are diagnosed here without opening any tool.

## Phase 2 — Classify the failure mode

| Symptom | Likely category | Fix location |
|---------|-----------------|--------------|
| `TimeoutError` on `locator.click()` | Test code — locator wrong OR page not loaded | Re-explore with the browser tool; fix the getter in `pages/app/*.page.ts` |
| `TimeoutError` on `expect(locator).toBeVisible()` | Test code (wrong locator) OR product (element genuinely absent) | UI Mode → snapshot at the assertion; if genuinely absent, report a product issue |
| `TimeoutError` on `page.goto(...)` | Data / env — Toolshop unreachable | Curl the URL; try again; if persistent, ask the user |
| Strict-mode violation: N elements match | Test code — locator too loose | Scope with `.filter({ hasText: ... })` or a parent; do NOT `.first()` |
| `expect(...).toHaveText(...)` mismatch | Data — string drifted OR product — copy changed | Snapshot the page again to get the current text; update if it's a real UI update, or report it if unexpected |
| Cart total ≠ Σ line totals | **Product** — real defect in Toolshop | Write it up with repro steps, keep the failing assertion |
| Passes alone, fails in suite | Test independence — shared demo state leaked | Add cleanup in `afterEach`; check no test left cart items / addresses behind |
| `loginPage is undefined` / `is not a function` | Fixture not registered or wrong import | Check `fixtures/pom/page-object-fixture.ts` and that the spec imports from `fixtures/pom/test-options.ts` |
| `forbidOnly` CI failure | `test.only(...)` committed | Grep for `test.only` and remove |

## Phase 3 — Reproduce locally

Narrow the run before opening any tool:

```bash
# Single file, sequential, no retries — deterministic
npx playwright test tests/app/e2e/checkout.spec.ts --workers=1 --retries=0

# Narrow by title
npx playwright test --grep "multi-item checkout" --workers=1 --retries=0

# Force artifacts
npx playwright test tests/app/e2e/checkout.spec.ts --trace on --video on
```

## Phase 4 — Investigate with the right tool

Pick one.

### UI Mode (`npm run test:ui`) — default first choice

- Click the failing test — replay it.
- Timeline scrubs through every action; DOM snapshot per step.
- **Pick locator** tool lets you test a candidate selector against the live DOM.
- Watch mode re-runs on save.
- Network tab shows API calls that fired (useful for "did the POST /carts actually happen?").

### Trace Viewer (`npx playwright show-trace <path>`) — for existing traces

- Action panel: every Playwright call, input args, outcome.
- DOM snapshots before/during/after.
- Console + Network at each step.

### Playwright MCP — for "the locator no longer matches"

The DOM changed. Do not "fix" the locator from memory. Re-explore with the
available browser tool: open the page, take a snapshot, and find the text. Follow
`../playwright-mcp/SKILL.md` for the evidence to collect.

Update the page-object getter with what you actually see.

### Inspector (`npm run test:debug`)

- Breakpoints in code (`debugger;`) work.
- `F10` steps over each action.
- Locator highlight overlays the page.

Use when logic (not selectors) is the suspect.

## Phase 5 — Fix at the root cause

| Diagnosis | Fix location |
|-----------|--------------|
| Locator returned wrong / zero / multiple elements | The page-object getter in `pages/app/*.page.ts` |
| Action raced ahead of navigation | The page-object action method — add `page.waitForResponse(...)` or a web-first assertion |
| UI text drifted (e.g. error message copy) | Update the assertion IF it's a legitimate UI change; else report it |
| Test depended on prior test's state | Move setup into `beforeEach` or a fixture; use unique data per test |
| Fixture missing / undefined | `fixtures/pom/page-object-fixture.ts` — add the fixture and its type; the spec imports from `fixtures/pom/test-options.ts` |
| Real product defect (e.g. cart total wrong) | Do NOT change the assertion. Write it up with steps to reproduce. Optionally `test.fail()` so the suite goes green while documenting the known defect |
| `Messages.*` UI string changed | Grep the codebase for the old string; update all usages |

## Phase 6 — Confirm stability

```bash
# Re-run the affected file 5x consecutively
for i in 1 2 3 4 5; do npx playwright test tests/app/e2e/checkout.spec.ts --workers=1 --retries=0 || break; done
```

Then run the full suite:

```bash
npx playwright test
```

Confirm:
- Originally failing test now passes.
- `npm run typecheck` and `npm run lint` are clean.
- No other test broke.
- No `test.only(...)` was left behind.
- If you touched a page object, all specs that consume it still pass.

## Escalating a product-side issue

Template:

```markdown
### <Short title>
**Severity:** low | medium | high
**Steps to reproduce:**
1. …
2. …
3. …
**Expected:** …
**Actual:** …
**Why it matters:** …
**Evidence:** `test-results/<test-id>/trace.zip`
```

The observation is worth reporting when:
- It reproduces reliably (or reliably intermittently).
- It's a real product misbehaviour, not a test bug, and not a shared-demo interference.
- A teammate reading the entry could reproduce it without you.

## See also

- `.agents/skills/playwright-mcp/SKILL.md` — re-explore when a locator misses
- `.agents/skills/selectors/SKILL.md` — strict-mode violations, scoping fixes
- `.agents/skills/page-objects/SKILL.md` — action-method wait patterns
- `.agents/skills/fixtures/SKILL.md` — "fixture is undefined" errors
