# Toolshop Playwright

TypeScript UI and API automation for https://practicesoftwaretesting.com. The
suite uses typed page objects, fixtures, enums, strict Zod schemas, and project
skills to keep tests small and repeatable.

## Run

Use Node.js 22 or newer. The version is pinned in `.nvmrc`.

```bash
npm ci                                  # installs dependencies and the Husky hook
npx playwright install --with-deps chromium

npx playwright test --list                      # discover tests without running them
npx playwright test tests/app/functional/login.spec.ts
npx playwright test tests/app/functional/search.spec.ts
npx playwright test tests/app/e2e/checkout.spec.ts --workers=1 --retries=0
npx playwright test tests/util/priceUtils.spec.ts # pure helper checks; no browser needed

npm test
npm run test:smoke
npm run test:e2e
npm run test:api                        # login contract; no browser needed beyond setup
npm run test:ui
npm run test:debug
npm run report

npm run typecheck                       # tsc --noEmit, strict
npm run lint                            # ESLint, zero warnings
npm run format                          # Prettier
npm run check:skills                    # skills index, shape, links, budget
npm run check:version                   # VERSION, package files, CHANGELOG agree
```

Tests use the public demo, not a local server. `config/app.ts` loads
`env/.env.example` (or `env/.env.<ENVIRONMENT>` when present), so the suite runs
with no local file. The `setup` project signs the customer in and saves
`.auth/app/appStorageState.json`; the `chromium-e2e` project depends on it and
reuses the state. The `chromium` project runs anonymous specs and helper checks
with no auth dependency. The `setup-api` project mints the API token without a
browser, and the `api` project runs the contract specs against it.

To point the suite at another environment, copy `env/.env.example` to
`env/.env.staging`, set the values, and run `ENVIRONMENT=staging npx playwright test`.

In UI mode, explicitly run setup before checkout if the auth file is missing or
stale. Never treat an old report as verification of modified code.

## Layout

| Path                                  | Purpose                                                            |
| ------------------------------------- | ------------------------------------------------------------------ |
| `AGENTS.md`                           | Single source of rules, workflow, and skills index                 |
| `.agents/skills/`                     | Skill playbooks, one folder per skill; plain Markdown              |
| `.agents/README.md`                   | How the skills and their checks fit together                       |
| `.mcp.json`                           | Playwright MCP server config; uses `@latest`, not a pinned version |
| `scripts/check-skills.js`             | Skills gates: index, shape, links, AGENTS.md budget                |
| `scripts/check-version.js`            | Fails when `VERSION` and the package files disagree                |
| `VERSION`, `CHANGELOG.md`             | One version value, and what changed at each release                |
| `AI-WORKFLOWS.md`                     | Task flows, reply markers, and the gates                           |
| `config/app.ts`                       | Reads `env/` and exports `appUrl`, `apiUrl`, `email`, `password`   |
| `enums/app/app.ts`                    | UI messages, routes, API endpoints, storage-state paths            |
| `playwright.config.ts`                | URL, project selection, timeouts, failure artifacts                |
| `pages/app/`                          | Login, home, product, cart, and checkout page objects              |
| `fixtures/pom/page-object-fixture.ts` | Page-object fixtures and `resetStorageState`                       |
| `fixtures/pom/test-options.ts`        | Shared `test`/`expect` import for every spec; merges fixture sets  |
| `fixtures/api/`                       | Typed `apiRequest` fixture and strict Zod response schemas         |
| `helpers/util/priceUtils.ts`          | Parsing Toolshop USD prices; invalid input throws                  |
| `test-data/static/`                   | Invalid logins, invalid price text, the billing address            |
| `test-data/factories/`                | Faker factory for credit card details                              |
| `tests/app/functional/`               | Login, search, and CO2 rating specs                                |
| `tests/app/e2e/`                      | The multi-item checkout journey                                    |
| `tests/app/api/`                      | Login and current-user contract specs                              |
| `tests/util/`                         | Price-parser checks                                                |
| `tests/app/auth.setup.ts`             | Produces the customer authentication state                         |
| `tests/app/auth-api.setup.ts`         | Mints the API access token over HTTP                               |
| `eslint.config.mjs`, `.prettierrc`    | Lint and format rules                                              |
| `.husky/pre-commit`                   | lint-staged, typecheck, skills and version checks                  |

## Coverage

The suite has 20 tests plus two setup projects:

| Spec                                     | Tests                                              |
| ---------------------------------------- | -------------------------------------------------- |
| `tests/app/functional/login.spec.ts`     | Valid sign-in plus five data-driven invalid logins |
| `tests/app/functional/search.spec.ts`    | Search, empty search, sort, and filter             |
| `tests/app/functional/co2Rating.spec.ts` | CO2 grade on the Combination Pliers page           |
| `tests/app/e2e/checkout.spec.ts`         | Multi-item checkout                                |
| `tests/app/api/login.spec.ts`            | Six login and current-user contract checks         |
| `tests/util/priceUtils.spec.ts`          | Two price-parser checks; no browser needed         |

Use `--list` for the current inventory; runtime and pass counts require a fresh run.

Checkout checks both products and summed totals before and after quantity changes,
then removal, payment-method fields, and confirmation. Prices come from the DOM.
Negative coverage includes invalid logins, empty search results, and the API
rejections for wrong, unknown and missing credentials. The API specs cover the
login contract and the current-user endpoint. Checkout field validation and
quantity boundaries remain future work.

## Decisions and limits

- Stable `data-test` hooks are configured centrally. Product names match exactly.
- Product lookup searches by name instead of relying on the initial catalogue page.
  It expects the uniquely named product on the returned search page; exhaustive
  pagination and duplicate-name handling remain outside this small suite.
- Search/filter/sort waits register the observed `QUERY` response before acting,
  then wait for its products to render. The home page waits for the first card, so
  a later sort cannot capture the older initial response.
- Category coverage checks visible inclusion/exclusion plus the category metadata
  returned by the UI request. It covers the displayed result page.
- The current app keeps its cart ID in tab session storage. Cleanup waits for an
  existing cart response before counting rows.
- Billing values are static because the demo runs an asynchronous postcode lookup.
  The cardholder name comes from a Faker factory; the card number and expiry stay
  valid fixed test values.
- The billing step reloads `GET /users/me` up to three times and resets the form to
  the saved profile address about 500 ms after it renders, so a single fill can be
  discarded. `fillBillingAddress` re-applies the whole address until the next-step
  button reports the form as valid.
- The demo rejects a cardholder name with a title or punctuation: `Mr. Haley`
  keeps the payment button disabled, `Mr Haley` does not. The factory keeps only
  ASCII letters and spaces.
- The API login token expires after 300 seconds. The `api` project depends on
  `setup-api`, so each run mints a fresh token.
- The featured arithmetic assumes ordinary, undiscounted products. Discounts and
  changes to shared catalogue data need separate coverage.
- Failure traces/videos are retained and screenshots captured. CI uploads the HTML
  report. Inspect retries instead of treating them as a fix for flaky behaviour.

## Agentic workflow

`AGENTS.md` holds the rules, the workflow, and the skills index. Codex, Cursor,
and GitHub Copilot read it directly, and the skills are plain Markdown that any
editor can open. See the
[official instructions guide](https://learn.chatgpt.com/docs/agent-configuration/agents-md).

The loop for each task:

1. Route the task with `ai-native-workflow` and read the owning skill.
2. Explore the live page, the API, or the source before you propose.
3. Propose with `Confidence`, `Rationale`, and `Unknowns`; wait for approval.
4. Apply the smallest change with typed objects, enums, and fixtures.
5. Write one focused test with assertions on a real outcome.
6. Run `npm run typecheck`, `npm run lint`, and `npm run check:skills`; then the
   test twice without retries.
7. Read the trace on failure. Report the evidence and the gaps.

Replies use the markers from `AI-WORKFLOWS.md`: ❓ question, 📋 proposal, 🚦
gate, ⛔ blocked, ✅ / ❌ result, 📦 report. Below confidence 5, ask before you
plan.

| Asset                | Role                                           |
| -------------------- | ---------------------------------------------- |
| `AGENTS.md`          | Rules and skills index, loaded every session   |
| `AI-WORKFLOWS.md`    | Step map per task, reply markers, gates        |
| `.agents/skills/`    | Playbooks, read on demand                      |
| `.mcp.json`          | Browser connection for live inspection         |
| `scripts/check-*.js` | Mechanical gates: skills, version, types, lint |

Verify browser-tool availability before you start. The Playwright test runner
works without an assistant.
