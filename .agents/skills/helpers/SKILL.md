---
name: helpers
description: Plain utility functions for this Toolshop suite — typed, pure functions with no Playwright fixture lifecycle, living in helpers/. The anchor example is parsePrice, which accepts only Toolshop USD price text and throws on missing or malformed input so a rendering error cannot look like $0. Use when adding a pure transform, formatter or parser, or deciding whether reusable code belongs in helpers/ or fixtures/.
---

# Helpers

## Critical rules

- **Helpers are plain functions.** No Playwright `use()` lifecycle. If you need setup → yield → teardown, it is a **fixture** (see `.agents/skills/fixtures/SKILL.md`).
- **Pure, deterministic, side-effect-free.** No env reads, no globals, no I/O. Inputs → outputs.
- **Typed signatures.** Every parameter and return value has a type. The input of a parser is `unknown`, because it comes from the DOM. No `any`.
- **Location:** `helpers/<area>/<name>.ts` — for example `helpers/util/priceUtils.ts`.
- **Named exports only:** `export function parsePrice(raw: unknown): number`. Never a default export.
- **JSDoc on the function** with `@param` and `@returns`.

## When to use a helper vs a fixture vs inline

| Need | Home |
|------|------|
| Pure transform (`"$12.34"` → `12.34`, format a date) | **Helper** in `helpers/` |
| Setup/teardown lifecycle around each test (empty cart before and after) | **Fixture** in `fixtures/pom/page-object-fixture.ts` |
| Locators and user actions on a page | **Page object** in `pages/app/` |
| Random happy-path data (cardholder name, address for creation) | **Factory** in `test-data/factories/<area>/` |
| One-off computation used in a single test | **Inline** — do not extract it |

## The anchor helper: `parsePrice`

The checkout journey reads prices from the DOM and asserts arithmetic. This
helper accepts only the formats the Toolshop UI renders and rejects everything
else.

```ts
// helpers/util/priceUtils.ts
/**
 * Parse Toolshop's non-negative USD price text ("$12.34", "12.34", "$1,234.56").
 * Reject missing or malformed text so a rendering error cannot masquerade as $0.
 * This is deliberately not a general-purpose currency parser.
 */
export function parsePrice(raw: unknown): number {
    const text = String(raw ?? '').trim();
    if (!/^\$?\s*(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(text)) {
        throw new Error(`parsePrice: cannot parse "${String(raw)}"`);
    }
    const amount = Number(text.replace(/[$,\s]/g, ''));
    if (!Number.isFinite(amount)) {
        throw new Error(`parsePrice: cannot parse "${String(raw)}"`);
    }
    return amount;
}
```

Why it is strict: a parser that returns `0` or `NaN` for `""`, `"$1,23.45"`
or `"abc"` would hide a broken price cell behind a passing arithmetic check.

Consumed in the page objects:

```ts
// pages/app/cart.page.ts — sketch
import { parsePrice } from '../../helpers/util/priceUtils';

async readLines(): Promise<CartLine[]> {
    // ...
    unit: parsePrice(await row.getByTestId('product-price').innerText()),
    line: parsePrice(await row.getByTestId('line-price').innerText()),
}
```

And asserted in the spec:

```ts
const lines = await cartPage.readLines();
for (const line of lines) {
    expect(line.line).toBeCloseTo(line.unit * line.qty, 2);
}
const total = await cartPage.readTotal();
expect(total).toBeCloseTo(lines.reduce((sum, line) => sum + line.line, 0), 2);
```

## Testing a helper

Pure helpers are checked in `tests/util/<name>.spec.ts`. The browser is not
needed; the spec still imports `test` and `expect` from `fixtures/pom/test-options.ts`.
Invalid inputs live in `test-data/static/util/invalid-values.ts`.

```ts
import { expect, test } from '../../fixtures/pom/test-options';
import { parsePrice } from '../../helpers/util/priceUtils';
import { INVALID_PRICE_TEXTS } from '../../test-data/static/util/invalid-values';

test('rejects missing or malformed prices', { tag: '@regression' }, () => {
    for (const text of INVALID_PRICE_TEXTS) {
        expect(() => parsePrice(text)).toThrow(/cannot parse/);
    }
});
```

## Other likely helpers for this scope

- **`uniqueEmail(prefix = 'qa')`** — returns `qa+<timestamp>-<random>@example.com` for registration tests, so runs do not collide on the shared demo.
- **`formatDate(...)`** — formats a date for an input field.

Keep them tiny, in `helpers/`, with typed signatures and JSDoc.

## See also

- `.agents/skills/fixtures/SKILL.md` — the sibling category with lifecycle
- `.agents/skills/page-objects/SKILL.md` — where `parsePrice` is called from
- `.agents/skills/test-standards/SKILL.md` — how the arithmetic assertion is structured
- `.agents/skills/selectors/SKILL.md` — messages and other strings in enums
