# Zod usage

Zod is the only parser at the data boundary. Version 4, imported as
`import { z } from 'zod'`.

## Schema types

| Need | Use | Why |
|---|---|---|
| An API object | `z.strictObject({...})` | Unknown keys fail; a contract change is visible |
| A value that may be `null` | `.nullable()` | The API sends the key with `null`, not omitted |
| A fixed string | `z.literal('bearer')` | Proves the exact value |
| A positive integer | `z.number().int().positive()` | Rejects `0` and `-1` |
| An email | `z.email()` | Format check at the boundary |
| A list | `z.array(Schema)` | Element type comes from the schema |

Do not use `z.any()`, `z.unknown()` in a response schema, or `.passthrough()`.
A permissive schema proves nothing.

## Deriving types

```ts
const LoginResponseSchema = z.strictObject({ /* ... */ });
type LoginResponse = z.output<typeof LoginResponseSchema>;
```

- `z.output` is what you get after parsing (defaults applied).
- `z.input` is what a caller must provide.
- Export the schema, then the type. Never a standalone interface for the same
  shape.

## Parsing

```ts
const body = await response.json();       // unknown
const login = LoginResponseSchema.parse(body);  // LoginResponse
```

- `parse` throws on a mismatch: the test fails with the field path. That is the
  point — do not catch it, and do not use `safeParse` to turn it into a boolean.
- Parse once per response, at the top of the test or in a named helper.
- Do not parse inside a page object: page objects do not see API bodies.

## Failure messages

A strict object reports the exact path and key. If a failure says
`Unrecognized key: "shoe_size"`, the API added a field: update the schema in the
same change as the test. Do not relax it to `.passthrough()`.

## Where not to use Zod

- **Inside a page object.** The DOM is typed by the locators.
- **For a pure function.** `helpers/util/priceUtils.ts` takes `string` and
  returns `number | null`. The parser is the type guard.
- **For test data.** `as const satisfies` proves the shape at compile time; a
  runtime parse adds nothing for a literal you control.
