---
name: api-testing
description: Add or review Toolshop API specs — route through the typed apiRequest fixture, validate every response with a strict Zod schema, and cover the login, current-user and product contracts. Use when a task adds an endpoint check, an auth token, or a request-level regression.
---

# API testing

## Critical rules

- **Call the live endpoint before you write the test.** Record the status and
  the body. The schema must match what the service returns, not the docs.
- **Specs use `apiRequest`, never `request.fetch` directly.** The typed layer
  adds the base URL, the bearer token and the JSON handling.
- **Validate the body with `Schema.parse(body)`.** A typed response without a
  parse is a cast in disguise. Never `as SomeType` on a response body.
- **Assert the status first, then the parsed body.** A 500 can still carry JSON.
- **Cover one negative case per rejected input shape.** For login: wrong
  password, unknown user, and a body without credentials.
- **API specs take the `@api` tag and live in `tests/app/api/`.** They run in
  the `api` project, which depends on `setup-api` and has no browser.
- **The token is minted in `tests/app/auth-api.setup.ts`.** Do not log in again
  inside a spec unless the test is about the login endpoint itself.
- **Never put a secret in the repo.** Credentials come from `config/app.ts`.

## Where things are

| Thing | File |
|---|---|
| Typed call function | `fixtures/api/api-request-fixture.ts` |
| Raw request layer | `fixtures/api/plain-function.ts` |
| Contracts | `fixtures/api/api-types.ts` |
| Response schemas | `fixtures/api/schemas/app/` |
| Shared error schemas | `fixtures/api/schemas/util/errorResponseSchema.ts` |
| Token setup | `tests/app/auth-api.setup.ts` |
| Token file helpers | `helpers/app/accessToken.ts` |
| Endpoint paths | `enums/app/app.ts` (`ApiEndpoints`) |
| API error text | `enums/app/app.ts` (`ApiErrors`) |

## Workflow

1. **Call the endpoint** with `curl` or the setup project. Note the status, the
   headers, and the body keys for one success and each rejection.
2. **Write or extend the schema** in `fixtures/api/schemas/`, as a strict
   object. Nullable fields are explicit; nothing is `z.any()`.
3. **Write the spec** in `tests/app/api/<area>.spec.ts`:

   ```ts
   const { status, body } = await apiRequest({
       method: 'POST',
       url: ApiEndpoints.LOGIN,
       body: { email, password },
       auth: false,
   });

   expect(status).toBe(401);
   const error = ErrorResponseSchema.parse(body);
   expect(error.error).toBe(expectedError);
   ```

4. **Move test inputs to `test-data/static/app/`** when the spec loops over
   them, so a new case is one row, not a new test body.
5. **Run it twice** without retries: `npm run test:api`.

## Authentication

- `auth: false` sends no token. Use it for the login contract itself.
- The default `auth: true` sends `process.env.ACCESS_TOKEN`, which the worker
  fixture loads from `.auth/app/apiAccessToken.json`.
- The demo token expires after five minutes. The `api` project depends on
  `setup-api`, so each run mints a fresh one. Do not cache a token in a spec.
- A request without a token is 401: `POST /users/login` returns
  `{ "error": "..." }`, `GET /users/me` returns `{ "message": "..." }`. Both
  shapes are in `enums/app/app.ts` and `schemas/util/errorResponseSchema.ts`.

## See also

- `references/coverage-matrix.md` — the contract matrix to keep complete
- `.agents/skills/type-safety/SKILL.md` — schema rules and inferred types
- `.agents/skills/fixtures/SKILL.md` — project and token wiring
- `tests/app/api/login.spec.ts` — the working example
