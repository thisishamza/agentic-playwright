---
name: type-safety
description: Keep the boundary between untyped data and TypeScript honest — strict Zod schemas for API responses, typed fixtures, typed page-object accessors, and no any or as-casts on external data. Use when a task adds a schema, a config value, an enum entry, or a type that crosses a layer.
---

# Type safety

## Critical rules

- **External data is `unknown` until a schema parses it.** That means API
  bodies, `process.env` values, and JSON files.
- **`Schema.parse(body)` is the only way into a typed value.** `as Foo` on a
  response is a cast: it hides a contract change instead of failing on it.
- **Strict objects at the API boundary.** An added or renamed field must fail
  the test, not slip through.
- **Nullable is explicit.** A field the API sends as `null` is `.nullable()`,
  not `.optional()` and not `z.any()`.
- **Infer types from the schema.** `z.output<typeof X>` — never a second,
  hand-written interface that can drift.
- **`tsc --noEmit` gates every change.** `npm run typecheck` must pass; the
  pre-commit hook and CI run it.
- **No `any`.** If a value is genuinely unknown, use `unknown` and parse it.

## Where types live

| Layer | File | Rule |
|---|---|---|
| API response contracts | `fixtures/api/schemas/**` | strict Zod objects |
| API request shapes | `fixtures/api/api-types.ts` | plain types, `unknown` body |
| Page objects | `pages/app/*.page.ts` | typed accessors and action returns |
| Fixtures | `fixtures/**` | typed fixture maps |
| Config | `config/app.ts` | validated in one place |
| Enums | `enums/app/app.ts` | `as const` enum members |

## Patterns

**Schema at the boundary, type from the schema:**

```ts
export const LoginResponseSchema = z.strictObject({
    access_token: z.string().min(1),
    token_type: z.literal('bearer'),
    expires_in: z.number().int().positive(),
});

export type LoginResponse = z.output<typeof LoginResponseSchema>;
```

**Enum instead of a literal:**

```ts
expect(error.error).toBe(ApiErrors.UNAUTHORIZED);
```

**Static test data stays narrow:**

```ts
export const REJECTED_LOGIN_CREDENTIALS = [
    /* ... */
] as const satisfies readonly RejectedLoginCredentials[];
```

`as const` keeps the literals; `satisfies` proves the shape. A typo in a field
name fails typecheck.

## Checks

```bash
npm run typecheck        # tsc --noEmit
npm run lint             # no-explicit-any and friends
npx playwright test --list   # specs still compile in the test runner
```

## See also

- `references/zod-usage.md` — the schema rules in more detail
- `.agents/skills/api-testing/SKILL.md` — where the schemas are used
- `.agents/skills/helpers/SKILL.md` — typed pure transformations
