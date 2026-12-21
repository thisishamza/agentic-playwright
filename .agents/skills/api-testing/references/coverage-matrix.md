# API coverage matrix

Captured from the live demo API on 2026-12-23. Update the evidence line when you
re-check an endpoint.

## Endpoints in use

| Method | Path | Auth | Success | Rejections seen |
|---|---|---|---|---|
| POST | `/users/login` | none | 200 `{access_token, token_type, expires_in}` | 401 `{error: "Unauthorized"}` (wrong password, unknown user); 401 `{error: "Invalid login request"}` (body without credentials) |
| GET | `/users/me` | bearer | 200 user object | 401 `{message: "Unauthorized"}` (no token) |
| GET | `/products` | none | 200 product list | — |
| GET | `/products/search` | none | 200 product list | — |
| POST | `/carts` | optional | 201 `{id}` | — (an anonymous cart is allowed) |
| DELETE | `/carts/{id}` | bearer | 204 empty | — |

## What each endpoint needs

| Endpoint | Positive | Negative |
|---|---|---|
| `/users/login` | valid demo credentials return a bearer token | wrong password, unknown user, missing body |
| `/users/me` | the minted token returns the demo customer | request without a token |
| `/products` | list parses against the product schema | — (public read) |
| `/carts` | cart is created, for a customer or anonymously | — |
| `/carts/{id}` | a test cart is deleted after use | unknown id |

## Rules

- One row in the negative column is one test. Do not merge two rejection shapes.
- A 4xx is a result: assert the status and the body, do not retry.
- The demo token expires after 300 seconds. A test that runs longer than that
  must mint a new token, not reuse a stale one.
- If a status or a body key changes, update this file and the schema in the
  same change. The matrix is evidence, not documentation of intent.

## Evidence log

| Date | Check | Result |
|---|---|---|
| 2026-12-23 | `POST /users/login` valid, wrong password, empty body | 200, 401, 401 |
| 2026-12-23 | `GET /users/me` with and without a token | 200, 401 |
| 2026-12-23 | `GET /products`, `/products/search?q=pliers` | 200, 200 |
| 2026-12-23 | `POST /carts` with and without a token; `DELETE /carts/{id}` | 201, 201, 204 |
