---
name: test-standards
description: Spec-file conventions for this Toolshop suite — typed specs that import test and expect from fixtures/pom/test-options.ts, one tag per test (@smoke / @regression / @e2e), test.step() Given/When/Then structure, web-first assertions, data-driven loops from test-data/static, cleanup for state-mutating tests, and the checked-in multi-item checkout journey. Use when creating or reviewing a spec file.
---

# Test Standards

## Critical rules

- **Imports:** `import { expect, test } from '../../../fixtures/pom/test-options';`. Never from `@playwright/test` inside a spec. Type-only imports are the one exception: `import type { Locator } from '@playwright/test'`.
- **Paths are TS and follow the layout:** `tests/app/functional/*.spec.ts`, `tests/app/e2e/*.spec.ts`, `tests/util/*.spec.ts`, setup in `tests/app/auth.setup.ts`.
- **One tag per test** — pick `@smoke`, `@regression`, or `@e2e`. Do not combine. Do not put tags on `test.describe(...)`.
- **Consume page objects via fixtures** — `async ({ loginPage }) => { ... }`. Never `new LoginPage(page)`. The `new PageObject(page)` call lives in `fixtures/pom/page-object-fixture.ts` only.
- **No literal strings for routes, messages or credentials.** Import them from `enums/app/app.ts`, `test-data/static/`, or `config/app.ts`.
- **Web-first assertions only** — `expect(locator).toBeVisible()`, `.toHaveText()`, `.toHaveURL()`. Never `page.waitForTimeout(...)`.
- **No inline text in assertions.** A UI message comes from `Messages`, a product name from a named constant at the top of the spec, input data from `test-data/`.
- **Use `test.step()`** for multi-phase tests (Given / When / Then) so the HTML report reads in order.
- **Every state-mutating test cleans up** in `test.beforeEach` or `test.afterEach` — Toolshop is shared. The checkout spec empties the cart before it adds items.
- **Data-driven negative tests use `for...of` outside the test block** — one test per case, each its own report row.
- **After adding or modifying a spec, run it twice without retries** and confirm a consistent pass. Flakiness is a signal.
- **No committed `test.only(...)`.**

## Test types and location

| Type | Directory | Purpose |
|------|-----------|---------|
| Functional specs | `tests/app/functional/*.spec.ts` | Login, search, CO2 rating — anonymous `chromium` project |
| E2E journeys | `tests/app/e2e/*.spec.ts` | Checkout — authenticated `chromium-e2e` project |
| Helper specs | `tests/util/*.spec.ts` | Pure helper checks, no browser needed |
| Setup | `tests/app/auth.setup.ts` | Produces the customer storage state for `chromium-e2e` |

## Tag guidance

| Tag | Use for |
|-----|---------|
| `@smoke` | Critical path — must pass before every deploy (valid sign-in, search) |
| `@regression` | Broader coverage — invalid logins, sort/filter, CO2 grade, helper checks |
| `@e2e` | Multi-feature journey — the multi-item checkout |

**One tag per test.** Pick the strongest reason the test runs.

```ts
// GOOD
test('signs in with valid customer credentials', { tag: '@smoke' }, async ({ loginPage }) => { ... });
test('rejects login: empty email', { tag: '@regression' }, async ({ loginPage }) => { ... });
test('multi-item checkout: ...', { tag: '@e2e' }, async ({ ... }) => { ... });

// BAD
test('login', { tag: ['@smoke', '@regression'] }, ...);   // no combining
test.describe('login @smoke', ...);                       // tag on describe
```

## Spec file skeleton

```ts
// tests/app/functional/login.spec.ts
import { appConfig } from '../../../config/app';
import { AppRoutes } from '../../../enums/app/app';
import { expect, test } from '../../../fixtures/pom/test-options';

test.describe('Login', () => {
    test.beforeEach(async ({ resetStorageState, loginPage }) => {
        await resetStorageState();
        await loginPage.open();
    });

    test(
        'signs in with valid customer credentials',
        { tag: '@smoke' },
        async ({ loginPage, page }) => {
            await test.step('WHEN the customer submits valid credentials', async () => {
                await loginPage.signIn(appConfig.email, appConfig.password);
            });

            await test.step('THEN they land on the account page', async () => {
                await expect(page).toHaveURL(new RegExp(AppRoutes.ACCOUNT));
                await expect(loginPage.accountNavMenu).toBeVisible();
            });
        }
    );
});
```

## Data-driven negative tests

Loop **outside** the test block so each case becomes its own test. The data
lives in `test-data/static/`, typed, so the compiler checks the error kind.

```ts
// test-data/static/app/invalidCredentials.ts
export const INVALID_LOGIN_ATTEMPTS = [
    {
        description: 'empty email',
        email: '',
        password: 'welcome01',
        expectedError: 'email-required',
        expectedMessage: Messages.EMAIL_REQUIRED,
    },
    // ...
] as const satisfies readonly InvalidLoginAttempt[];
```

```ts
// tests/app/functional/login.spec.ts
for (const { description, email, password, expectedError, expectedMessage } of INVALID_LOGIN_ATTEMPTS) {
    test(`rejects login: ${description}`, { tag: '@regression' }, async ({ loginPage, page }) => {
        await loginPage.signIn(email, password);
        await expect(errorLocator(loginPage, expectedError)).toContainText(expectedMessage);
    });
}
```

Map the expected-error kind to its page-object locator in a small helper at the
top of the spec, exactly like `errorLocator` in the login spec.

## Checked-in checkout journey — structural pattern

The real spec is `tests/app/e2e/checkout.spec.ts`. It owns these patterns:

- **Storage state comes from the `chromium-e2e` project.** Do not add `test.use({ storageState })` to the spec.
- **`test.beforeEach` empties the cart.** The demo is shared; leave it clean.
- **Given/When/Then in `test.step()`** — the report reads like the acceptance criterion.
- **`parsePrice` + arithmetic** — line totals and cart total are read from the DOM and asserted with `toBeCloseTo`, inside a retried block, because a row and the footer may update at different times. No hard-coded catalogue prices.
- **Billing address is static** (`test-data/static/app/billing.ts`); **cardholder name comes from the Faker factory** (`test-data/factories/app/payment.factory.ts`). Card number and expiry stay valid fixed test values.

## Cleanup

Any test that changes cart, account or shared state must restore it:

```ts
test.beforeEach(async ({ cartPage }) => {
    await cartPage.emptyCart();
});
```

If a fixture can own the cleanup, prefer that: the fixture runs teardown even
when the test throws. See `.agents/skills/fixtures/SKILL.md`.

## Web-first assertions

```ts
// GOOD — auto-waits and retries until timeout
await expect(loginPage.errorMessage).toBeVisible();
await expect(homePage.noResults).toHaveText(new RegExp(Messages.NO_PRODUCTS_FOUND, 'i'));
await expect(page).toHaveURL(new RegExp(AppRoutes.ACCOUNT));
await expect(homePage.productNames).toHaveCount(0);

// FORBIDDEN
await page.waitForTimeout(1500);
```

If you must wait for a network call, do it in the page-object method with
`page.waitForResponse(...)`, not in the spec.

## Running

```bash
npx playwright test tests/app/e2e/checkout.spec.ts --workers=1 --retries=0
npx playwright test tests/app/functional/search.spec.ts
npx playwright test tests/util/priceUtils.spec.ts
npm run test:e2e
npm run test:ui
npm run lint
npm run typecheck
```

## See also

- `.agents/skills/page-objects/SKILL.md` — the classes specs consume
- `.agents/skills/fixtures/SKILL.md` — the import point and storage state
- `.agents/skills/selectors/SKILL.md` — locator choices and `enums/app/app.ts`
- `.agents/skills/debugging/SKILL.md` — start here when a spec fails
