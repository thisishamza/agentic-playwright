---
name: selectors
description: Selector strategy for Toolshop — priority order (getByTestId first when a stable data-test hook exists, then getByRole → getByLabel → getByPlaceholder → getByText), forbidden patterns (XPath, .nth without justification, CSS classes as primary), and the mandatory feedback/validation-message selectors every form/CRUD page object must include. Use when authoring or updating locators, reviewing a page object for missing selectors, or reasoning about why a locator is flaky.
---

# Selector Strategy

## Critical rules

- **Explore first.** Read `.agents/skills/playwright-mcp/SKILL.md` and snapshot the live page **before** writing any locator. No selectors from memory, screenshots, or old spec files.
- **Selector priority order (mandatory for this project):**
  1. `page.getByTestId('...')` — Toolshop exposes stable `data-test` hooks on most interactive elements. **This is the preferred primary strategy** because the app provides it. This is a deliberate override of Playwright's general guidance (which puts accessibility first): the app's design points here.
  2. `page.getByRole('...', { name: '...' })` — for elements without a `data-test` hook. Use the accessible name observed from the MCP snapshot.
  3. `page.getByLabel('...')` — for form inputs where the label is the most stable identifier.
  4. `page.getByPlaceholder('...')` — inputs without a label.
  5. `page.getByText('...')` — static messages, non-interactive elements.
- **Never use XPath.** `page.locator('//...')` and `'xpath=...'` are forbidden.
- **`.nth()` and positional locators are forbidden** unless a stable hook is genuinely unavailable AND a code comment documents why.
- **CSS classes/IDs are last resort only.** `page.locator('.btn-primary')` requires a comment justifying why no semantic option worked.
- **Every page object covering a form or mutation must include feedback locators** — success message, error message, field validation. See "Feedback locators" below.
- **Capture exact text** — use the available browser find tool to verify a string exists before hard-coding it in `getByText`.

## Priority order in practice

### 1. `getByTestId` (Toolshop's stable hooks — preferred)

Toolshop places `data-test="..."` on nearly every interactive element. When present, use it:

```ts
page.getByTestId('email');            // login email input
page.getByTestId('login-submit');     // login button
page.getByTestId('product-name');     // product card name
page.getByTestId('add-to-cart');      // PDP button
page.getByTestId('cart-item');        // cart row
page.getByTestId('cart-total');       // cart footer total
```

Enumerate all hooks on the current page with the evaluate snippet in `../playwright-mcp/SKILL.md`. Never guess a hook name — verify it exists.

### 2. `getByRole` with accessible name

When no `data-test` hook exists, prefer the accessibility tree:

```ts
page.getByRole('button', { name: 'Sign in' });
page.getByRole('link', { name: 'My account' });
page.getByRole('heading', { name: 'Checkout' });
page.getByRole('textbox', { name: 'Address' });
```

Get the exact accessible name from a page snapshot — do not guess capitalization or trailing whitespace.

### 3. `getByLabel` for labelled inputs

```ts
page.getByLabel('First name');
page.getByLabel('Postcode');
```

Playwright matches `<label for="...">` and `aria-labelledby`. Prefer this over `getByRole('textbox', ...)` when a real label exists.

### 4. `getByPlaceholder` — inputs without a label

Toolshop's search box, for example:

```ts
page.getByPlaceholder('Search');
```

### 5. `getByText` — static, non-interactive content

```ts
page.getByText(Messages.INVALID_CREDENTIALS);  // login error
page.getByText(/Thanks for your order!/i);     // confirmation, no data-test hook
```

For strings you assert repeatedly, add them to `Messages` in `enums/app/app.ts` so a UI text change fails in one place.

## Forbidden patterns

```ts
// FORBIDDEN — XPath
page.locator('//button[text()="Sign in"]');
page.locator('xpath=//div[@id="cart"]');

// FORBIDDEN — CSS classes as primary
page.locator('.btn-primary');
page.locator('#login-button');

// FORBIDDEN — positional without justification
page.getByRole('row').nth(2).getByRole('button');

// ACCEPTABLE — positional WITH a documented reason
// The product grid has no per-card data-test hook; nth() is scoped to the row.
// Ticket: product card has no data-test hook.
const secondProduct = page.getByTestId('product').nth(1);
```

## Scoping and disambiguation

When a locator matches multiple elements, Playwright throws a strict-mode violation. Fix at the scope, not by adding `.first()`:

```ts
// BAD — silently hides ambiguity
page.getByRole('button', { name: 'Remove' }).first().click();

// GOOD — scope to the cart line for the product being removed
const row = page.getByTestId('cart-item').filter({ hasText: 'Pliers' });
await row.getByRole('button', { name: 'Remove' }).click();
```

## Feedback and validation locators (mandatory)

Every page object that covers a form or a mutation **must** expose locators for the feedback the app shows. A page object with 6 input locators and 0 feedback locators is incomplete — tests using it can only assert "the button worked," not "the outcome was correct."

Required feedback types per page (adapt to what the page actually shows):

| Feedback | When it appears on Toolshop | Locator pattern |
|----------|------------------------------|-----------------|
| Success message | After signup, password change, order placed | `page.getByRole('alert')` or `page.getByText('Your order has been placed')` |
| Error message | Invalid login, failed checkout | `page.getByTestId('login-error')` when it exists, else `getByRole('alert')` |
| Field validation | Empty required field on blur/submit | `page.getByText('This field is required')` scoped to the field's container |
| Toast / notification | Item added to cart | `page.getByRole('status')` or the toast's stable hook |

Capture each with MCP by triggering the state (submit empty form → snapshot → copy exact text) before writing the locator.

## Choosing between similar candidates

- Element has a `data-test` hook? → `getByTestId(...)`. Stop.
- Otherwise it has a role + accessible name? → `getByRole(...)`.
- It's an input with a real `<label>`? → `getByLabel(...)`.
- Nothing above? Snapshot again — you probably missed something. If genuinely nothing, `getByText` for static content, or last-resort CSS with a comment.

## See also

- `.agents/skills/playwright-mcp/SKILL.md` — where to get the hook names and accessible names from
- `.agents/skills/page-objects/SKILL.md` — where these locators live (as `get` accessors)
- `.agents/skills/debugging/SKILL.md` — strict-mode violations, "locator not found", and stale-locator failures