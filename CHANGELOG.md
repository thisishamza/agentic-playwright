# Changelog

All notable changes to this suite. The version in `VERSION` is the source of
truth; `npm run version:stamp` copies it into the package files.

## [1.1.0] - 2026-12-23

### Added

- TypeScript migration: `pages/`, `fixtures/`, `helpers/`, `tests/` and the
  Playwright config are typed, with a strict `tsconfig.json`.
- Sources of truth: `config/app.ts` (env), `enums/app/app.ts` (routes,
  messages, endpoints, storage paths), `test-data/static` and
  `test-data/factories`.
- API layer: typed `apiRequest` fixture, strict Zod response schemas, an
  `auth-api` setup that mints the token without a browser, and the `api`
  project with `tests/app/api/login.spec.ts`.
- AI layer: `ai-native-workflow`, `api-testing` and `type-safety` skills, the
  conversation contract, `AI-WORKFLOWS.md`, and the `check:skills` gate.
- Tooling: ESLint flat config, Prettier, Husky with lint-staged, `VERSION`,
  `CHANGELOG.md`, and the `check:version` gate.

### Fixed

- The checkout journey no longer fails when Faker adds a title to the cardholder
  name: the demo keeps the payment button disabled for punctuation, so the
  factory now produces letters and spaces only.
- `fillBillingAddress` re-applies the address until the next-step button is
  enabled. The billing step reloads `GET /users/me` and resets the form to the
  saved profile address, which could wipe a single fill.

### Changed

- Anonymous UI specs run in the `chromium` project; authenticated journeys run
  in `chromium-e2e` with the saved storage state.
- `HomePage.open()` waits for the first product card, so sorting cannot read a
  response from the initial catalogue load.

### Removed

- The JavaScript sources and the customer credentials file; credentials now
  come from the environment with a public demo default.
- The duplicated skill tree and the Claude-only command wrappers. `.agents/skills/`
  is now the single copy, so the parity gate and its sync script are gone.

## [1.0.0] - 2026-12-01

Initial submission: UI automation for the Toolshop demo, with page objects,
fixtures, a checkout journey and helper checks.
