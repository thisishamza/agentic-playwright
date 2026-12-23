---
name: page-objects
description: Page Object Model conventions for this Toolshop suite — one typed class per page in pages/app, locators as `get` accessors returning Locator, user-oriented action methods (signIn, addToCart, updateQuantity), typed parameters, JSDoc on actions only, and mandatory feedback locators on any form page. Use when creating or extending a page object, or reviewing one for missing pieces.
---

# Page Object Model

## Critical rules

- **One class per page**, placed in `pages/app/<name>.page.ts`. Export the class.
- **The constructor takes `page`** as a private readonly parameter property: `constructor(private readonly page: Page) {}`.
- **Locators are `get` accessors** returning `Locator`. Locator `get`s carry no JSDoc; the name says what they are.
- **Parameters and return values are typed.** `async signIn(email: string, password: string): Promise<void>`, `async readTotal(): Promise<number>`. No `any`.
- **Action methods are user-oriented verbs**: `signIn(email, password)`, `search(query)`, `addToCart(quantity)`, `updateQuantity(itemName, qty)`, `removeItem(itemName)`, `proceedToPayment()`. Not `clickSubmitButton()`.
- **JSDoc on action methods only** (`@param`, `@returns`). Not on locator getters, and not on the class unless it adds information.
- **No business assertions in plain actions.** Business assertions belong in specs. A page object may assert that its own action finished, such as a visible form or a reconciled line total; that is how the spec knows the action completed.
- **Wait for state changes inside the method** — web-first assertions or `page.waitForResponse(...)`. Never `page.waitForTimeout(...)`.
- **Routes and messages come from `enums/app/app.ts`.** No route literal in a page object.
- **Feedback locators are mandatory** for form pages — see `.agents/skills/selectors/SKILL.md`.
- **Register the new page object as a fixture** in `fixtures/pom/page-object-fixture.ts` — specs never `new LoginPage(page)`.

## File shape

```ts
// pages/app/login.page.ts
import { expect, type Locator, type Page } from '@playwright/test';
import { AppRoutes } from '../../enums/app/app';

export class LoginPage {
    constructor(private readonly page: Page) {}

    // ==================== Locators ====================

    get emailInput(): Locator {
        return this.page.getByTestId('email');
    }

    get submitButton(): Locator {
        return this.page.getByTestId('login-submit');
    }

    // ==================== Feedback locators ====================

    get emailError(): Locator {
        return this.page.getByTestId('email-error');
    }

    get errorMessage(): Locator {
        return this.page.getByTestId('login-error');
    }

    // ==================== Actions ====================

    /**
     * Opens the sign-in page and waits for the form to render.
     * @returns {Promise<void>} Resolves when the submit button is visible.
     */
    async open(): Promise<void> {
        await this.page.goto(AppRoutes.LOGIN);
        await expect(this.submitButton).toBeVisible();
    }
}
```

## Rules in detail

### Getters, not constructor fields

```ts
// PREFERRED — the project convention
get submitButton(): Locator {
    return this.page.getByTestId('login-submit');
}

// AVOID — no runtime benefit, and it breaks the getter-only rule
constructor(page: Page) {
    this.submitButton = page.getByTestId('login-submit');
}
```

### Action method naming

User verbs, not UI verbs. The name should read like a user story step.

```ts
// GOOD
async addToCart(quantity = 1): Promise<void> { ... }
async proceedToPayment(): Promise<void> { ... }
async updateQuantity(itemName: string, qty: number): Promise<void> { ... }

// BAD
async clickAddToCartButton(): Promise<void> { ... }
async typeIntoQuantityField(qty: number): Promise<void> { ... }
```

### No business assertions in plain actions

```ts
// BAD — the spec cannot tell what was checked
async signIn(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.submitButton.click();
    await expect(this.page).toHaveURL(new RegExp(AppRoutes.ACCOUNT));
}

// GOOD — the action does the action; the spec asserts the outcome
async signIn(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
}
```

### Waiting properly

Wait for the operation and its rendered result. Never `waitForTimeout`.

```ts
// GOOD — the badge is the rendered result of the add
async addToCart(quantity = 1): Promise<void> {
    const before = await this.readCartBadge();
    await this.quantityInput.fill(String(quantity));
    await this.addToCartButton.click();
    await expect(this.cartBadge).toHaveText(String(before + quantity));
}

// ALSO GOOD — wait for the response and the render it causes
const [response] = await Promise.all([
    this.page.waitForResponse((r) => r.request().method() === 'QUERY'),
    action(),
]);
await expect(this.productNames).toHaveText(body.data.map((p) => p.name));

// FORBIDDEN
await this.addToCartButton.click();
await this.page.waitForTimeout(1000);
```

## Component composition (for reusable UI)

When a fragment appears on several pages (site header, cart badge), extract it
under `pages/components/`:

```ts
// pages/components/navigation.component.ts
export class NavigationComponent {
    constructor(private readonly page: Page) {}

    get cartBadge(): Locator {
        return this.page.getByTestId('cart-quantity');
    }

    async openCart(): Promise<void> {
        await this.page.getByTestId('nav-cart').click();
    }
}
```

Compose it into the pages that need it: `this.nav = new NavigationComponent(page)`.
Specs then reach through: `await homePage.nav.openCart()`.

## Registration

```ts
// fixtures/pom/page-object-fixture.ts — excerpt
import { LoginPage } from '../../pages/app/login.page';

export const test = base.extend<PageObjectFixtures>({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
});
```

Add the matching entry to `PageObjectFixtures`. Full pattern:
`.agents/skills/fixtures/SKILL.md`.

## Before writing the class

1. Explore the live page with `.agents/skills/playwright-mcp/SKILL.md`.
2. Confirm each locator exists and capture the exact `data-test` value or accessible name.
3. List the feedback states (success, error, field validation) and copy the rendered text into `enums/app/app.ts`.
4. Draft the class with typed actions and JSDoc.
5. Register it in the fixture file.
6. Write or update the spec. Run it twice without retries.

## See also

- `.agents/skills/selectors/SKILL.md` — the locator priority order
- `.agents/skills/playwright-mcp/SKILL.md` — how to explore before writing
- `.agents/skills/fixtures/SKILL.md` — how to register the page object as a fixture
- `.agents/skills/debugging/SKILL.md` — when a page-object method times out
