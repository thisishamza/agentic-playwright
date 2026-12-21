---
name: fixtures
description: Playwright fixture conventions for this Toolshop suite — `fixtures/pom/page-object-fixture.ts` extends the base test with one typed fixture per page object plus `resetStorageState`, and `fixtures/pom/test-options.ts` is the single import point for specs. Use when adding a page object fixture, wiring the authenticated or anonymous start state, or deciding whether reusable code should be a fixture or a helper.
---

# Fixtures

## Critical rules

- **Specs import `test` and `expect` from `fixtures/pom/test-options.ts`** — never from `@playwright/test`. This is the single import point.
- **Page objects are injected via fixtures** — `async ({ loginPage }) => { ... }`. Never `new LoginPage(page)` in a spec.
- **Fixture files are typed.** Declare the fixture map in a `type` such as `PageObjectFixtures`; the compiler then catches a missing or misspelled fixture name.
- **Auth state is a Playwright storage-state file**, produced once by `tests/app/auth.setup.ts` and reused by the `chromium-e2e` project. Do not log in inside every test.
- **Anonymous specs must not depend on setup.** The `chromium` project has no storage state and no `setup` dependency.
- **Plain functions with no lifecycle** (like `parsePrice`) go in `helpers/`, not `fixtures/`. See `.agents/skills/helpers/SKILL.md`.
- **Teardown uses the `use()` callback** — code after `await use(x)` runs on teardown, even if the test fails.

## File shape

```ts
// fixtures/pom/page-object-fixture.ts
import { test as base } from '@playwright/test';
import { CartPage } from '../../pages/app/cart.page';
import { LoginPage } from '../../pages/app/login.page';

export type PageObjectFixtures = {
    loginPage: LoginPage;
    cartPage: CartPage;
    resetStorageState: () => Promise<void>;
};

export const test = base.extend<PageObjectFixtures>({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    cartPage: async ({ page }, use) => {
        await use(new CartPage(page));
    },
    resetStorageState: async ({ context, page }, use) => {
        await use(async () => {
            await context.clearCookies();
            await page.evaluate(() => window.sessionStorage.clear());
        });
    },
});
```

```ts
// fixtures/pom/test-options.ts
export { test } from './page-object-fixture';
export { expect } from '@playwright/test';
```

Specs then look like:

```ts
// tests/app/functional/login.spec.ts
import { expect, test } from '../../../fixtures/pom/test-options';

test('signs in with valid customer credentials', { tag: '@smoke' }, async ({
    loginPage,
    page,
}) => {
    await loginPage.open();
    await loginPage.signIn('customer@practicesoftwaretesting.com', 'welcome01');
    await expect(page).toHaveURL(/\/account/);
});
```

## Starting signed out

`resetStorageState` clears cookies, permissions, localStorage and sessionStorage.
Use it in a `beforeEach` when the spec must start signed out:

```ts
test.beforeEach(async ({ resetStorageState, loginPage }) => {
    await resetStorageState();
    await loginPage.open();
});
```

## Authenticated customer via storage state

The checkout journey starts signed in.

### 1. The setup project signs in once and saves cookies

```ts
// tests/app/auth.setup.ts
import { appConfig } from '../../config/app';
import { StorageStatePaths } from '../../enums/app/app';
import { expect, test as setup } from '../../fixtures/pom/test-options';

setup('authenticate as customer', async ({ page, loginPage }) => {
    await loginPage.open();
    await loginPage.signIn(appConfig.email, appConfig.password);
    await expect(page).toHaveURL(/\/account/);
    await page.context().storageState({ path: StorageStatePaths.APP });
});
```

### 2. `playwright.config.ts` wires it as a dependency project

```ts
projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts$/ },
    {
        name: 'chromium-e2e',
        testMatch: /[\\/]e2e[\\/].*\.spec\.ts$/,
        use: { ...devices['Desktop Chrome'], storageState: StorageStatePaths.APP },
        dependencies: ['setup'],
    },
],
```

### 3. The e2e spec gets the state from its project

Do not add `test.use({ storageState })` to the spec. The project owns it, and a
spec that also sets it would run the setup for nothing.

```ts
// tests/app/e2e/checkout.spec.ts — starts already signed in
test.describe('Featured multi-item checkout', () => {
    test.beforeEach(async ({ cartPage }) => {
        await cartPage.emptyCart();
    });
});
```

## When to add a new fixture vs a helper

| Need | Home |
|------|------|
| New page object wired into DI | `fixtures/pom/page-object-fixture.ts` plus the type |
| Pure function that transforms a value (`"$12.34"` → `12.34`) | `helpers/` — see `.agents/skills/helpers/SKILL.md` |
| Per-test setup + guaranteed teardown of shared demo state | New fixture using the `use()` callback |
| One-off state prep for a single test | Inline in `test.beforeEach` — do not fixture-ify one-shot code |

## Teardown pattern

```ts
emptyCartBeforeAndAfter: [
    async ({ cartPage }, use) => {
        await cartPage.emptyCart();
        await use();
        await cartPage.emptyCart();
    },
    { auto: false },
],
```

Set `{ auto: true }` if every test in a file should get it without naming it.

## See also

- `.agents/skills/page-objects/SKILL.md` — how to build the class before you register it
- `.agents/skills/helpers/SKILL.md` — the sibling category (no lifecycle)
- `.agents/skills/test-standards/SKILL.md` — how specs consume fixtures
- `.agents/skills/debugging/SKILL.md` — "loginPage is undefined" / storage-state errors
