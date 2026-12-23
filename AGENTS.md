# Toolshop Playwright — agent instructions

One file holds the rules for every coding assistant. Codex, Cursor and GitHub
Copilot read this file directly.

- **Application under test:** [Practice Software Testing (Toolshop)](https://practicesoftwaretesting.com)
- **Stack:** TypeScript (strict), Playwright Test, ESLint, Prettier, Husky
- **Tests:** run against the public demo, not a local server
- **Sources of truth:** `env/.env.example` for URLs and the demo account, `config/` for typed config, `enums/` for routes, messages, endpoints and storage paths, `test-data/` for input data

The demo data resets and other people change it. Use unique values for anything
you create, and do not expect data to persist between runs.

## Constitution

### MUST

| Rule                                 | Requirement                                                                                                                                                                                                        |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Explore before writing selectors** | Inspect the live DOM and requests before adding or changing a locator or wait. Use an available browser tool or an explicit Playwright exploration script. If inspection is blocked, report the gap — never guess. |
| **Stable locators**                  | 1. `getByTestId` for a stable `data-test` hook. 2. `getByRole` with an accessible name. 3. `getByLabel`. 4. `getByPlaceholder`. 5. `getByText`.                                                                    |
| **Page objects**                     | One class per page in `pages/app/<name>.page.ts`. Locators are `get` accessors. Actions are typed user verbs such as `signIn` and `updateQuantity`.                                                                |
| **Fixtures**                         | Specs import `test` and `expect` from `fixtures/pom/test-options.ts`. Page objects come from fixtures, never `new LoginPage(page)` in a spec.                                                                      |
| **Type safety**                      | Every function has typed parameters and a return type. No `any`. `npm run typecheck` is clean.                                                                                                                     |
| **No inline literals**               | Routes, UI messages and endpoint paths come from `enums/app/app.ts`; input data from `test-data/`; URLs and credentials from `config/app.ts`.                                                                      |
| **Read displayed values**            | Read cart prices and totals from the page and assert the arithmetic. Never hard-code catalogue prices.                                                                                                             |
| **Wait for the outcome**             | Wait for the operation and its rendered result. Do not add fixed sleeps.                                                                                                                                           |
| **Clean up**                         | Remove the cart items or data the test created, even when an assertion fails.                                                                                                                                      |
| **Report the result**                | State the files changed, the locator reason, and the actual test result.                                                                                                                                           |

### SHOULD

| Rule                          | Recommendation                                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------------------------------- |
| **Given / When / Then**       | Use `test.step()` for multi-phase tests so the HTML report reads in order.                               |
| **Auth by storage state**     | Reuse the saved customer session. Anonymous specs must not depend on login.                              |
| **One tag per test**          | `@smoke`, `@regression`, or `@e2e`.                                                                      |
| **Data-driven negatives**     | Loop over a static table so each case is its own report row.                                             |
| **Generated happy-path data** | Use a Faker factory from `test-data/factories/app/` for values that no fixed validation rule constrains. |
| **JSDoc on actions**          | `@param` and `@returns` on page-object action methods only.                                              |

### WON'T

| Rule                                         | Forbidden                                                                                                         |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **No XPath**                                 | `xpath=...` or `//...` locators.                                                                                  |
| **No hard waits**                            | `page.waitForTimeout(...)`. Use a web-first assertion or a response wait.                                         |
| **No positional shortcuts**                  | `.nth()` or `.first()` to hide ambiguity.                                                                         |
| **No CSS or ID selectors as primary**        | `.btn-primary` and `#submit` need a comment that explains why the semantic option failed.                         |
| **No weakened assertions**                   | No swallowed failures, no relaxed expectations, no `.only` in commits.                                            |
| **No page object without feedback locators** | Any form or action page needs its success, error, and validation locators.                                        |
| **No `@playwright/test` import in a spec**   | Import `test` and `expect` from `fixtures/pom/test-options.ts`. A `import type` for a type is the only exception. |

## Workflow

**Route first:** read `.agents/skills/ai-native-workflow/SKILL.md` on any task
that touches more than one file. It routes to the owning skill and sets the
reply contract in `AI-WORKFLOWS.md`: ❓ question, 📋 proposal with
`Confidence: <1-10>`, `Rationale` and `Unknowns`, 🚦 gate, ⛔ blocked,
✅ / ❌ result, 📦 report. Below confidence 5, ask before you plan. A human
answer is input, not approval.

**Add a test:** state the expected behaviour → inspect the app → reuse or extend
page objects and fixtures → write focused assertions → `npm run typecheck` and
`npm run lint` → run the affected file with `--workers=1 --retries=0`, twice →
report the evidence and limits.

**Fix a failure:** read the error and trace → state a hypothesis → inspect the
evidence → make the smallest supported fix → run again without retries. A
repeatable failure alone does not prove a product bug. Separate test defects,
environment or data changes, and product behaviour.

**Finish:** report what you changed, what you checked, and what you could not
check.

## Skills Index

Skills are the detailed playbooks. Read the matching skill before you work in
that area. They live in `.agents/skills/` as plain Markdown, one folder per
skill; `npm run check:skills` keeps the index and the files in step.

| Skill                | Read when                                    | Covers                                                               |
| -------------------- | -------------------------------------------- | -------------------------------------------------------------------- |
| `ai-native-workflow` | Any non-trivial task, and after a compaction | Routing, confidence gate, reply markers, approval                    |
| `playwright-mcp`     | Any UI exploration, before writing locators  | Inspecting the live DOM, requests, and feedback states               |
| `selectors`          | `pages/app/**`                               | Locator priority, exact product names, feedback locators, enums      |
| `page-objects`       | `pages/app/**`                               | Typed class shape, `get` accessors, action waits, JSDoc              |
| `fixtures`           | `fixtures/**`, `tests/app/*.setup.ts`        | Fixture split, storage state, `resetStorageState`, fixture or helper |
| `api-testing`        | `tests/app/api/**`, `fixtures/api/**`        | Typed requests, status-first assertions, token handling              |
| `type-safety`        | `fixtures/api/schemas/**`, `enums/**`        | Zod contracts, inferred types, no `any` or casts                     |
| `test-standards`     | `tests/**`                                   | Spec layout, tags, steps, data tables, cleanup                       |
| `helpers`            | `helpers/**`                                 | Pure typed functions, the strict price parser                        |
| `debugging`          | A failing or flaky test                      | Failure classes, traces, root-cause fixes                            |
| `add-test`           | A new test is requested                      | End-to-end steps from exploration to verification                    |
| `explore-page`       | A page must be explored                      | Locator-candidate table, no code changes                             |

## Layout

| Path                                  | Purpose                                                 |
| ------------------------------------- | ------------------------------------------------------- |
| `config/app.ts`                       | Loads `env/` and exports the URLs and demo account      |
| `enums/app/app.ts`                    | UI messages, routes, API endpoints, storage-state paths |
| `fixtures/pom/page-object-fixture.ts` | Page-object fixtures and `resetStorageState`            |
| `fixtures/pom/test-options.ts`        | Shared `test` and `expect`, the single import point     |
| `pages/app/`                          | Page objects                                            |
| `helpers/util/`                       | Pure functions                                          |
| `test-data/static/`                   | Typed static tables (`as const`)                        |
| `test-data/factories/`                | Faker factories for happy-path values                   |
| `tests/app/functional/`               | Anonymous UI specs                                      |
| `tests/app/e2e/`                      | Authenticated journeys (`chromium-e2e` project)         |
| `tests/app/api/`                      | API contract specs (`api` project)                      |
| `tests/util/`                         | Helper checks, no browser                               |
| `tests/app/auth.setup.ts`             | Produces the customer storage state                     |
| `tests/app/auth-api.setup.ts`         | Mints the API access token                              |
| `fixtures/api/`                       | Typed request fixture and Zod response schemas          |
| `AI-WORKFLOWS.md`                     | Step map per task, reply markers, gates                 |
| `playwright.config.ts`                | URL, projects, timeouts, artifacts                      |
| `eslint.config.mjs`, `.prettierrc`    | Lint and format rules                                   |
| `.husky/pre-commit`                   | lint-staged, typecheck, skills check                    |
| `.agents/skills/`                     | Skill playbooks, one folder per skill                   |
| `.agents/README.md`                   | How the skills are organised                            |
| `.mcp.json`                           | Playwright MCP server for this project                  |
