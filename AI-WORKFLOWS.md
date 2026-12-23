# AI workflows

How a task moves through this repo: which skill owns each step, what evidence
it needs, and what "done" means. Read `.agents/skills/ai-native-workflow/SKILL.md`
first on any non-trivial task.

## The universal spine

| #   | Step                                 | Owner                            | Evidence                          |
| --- | ------------------------------------ | -------------------------------- | --------------------------------- |
| 1   | Restate the task and name the files  | `ai-native-workflow`             | the request, the current source   |
| 2   | Route to the owning skill            | `ai-native-workflow`             | the routing table                 |
| 3   | Explore the live page, API or source | `playwright-mcp`, `explore-page` | DOM, requests, or a response body |
| 4   | Propose with confidence and unknowns | `ai-native-workflow`             | 📋 block                          |
| 5   | Wait for human approval              | `ai-native-workflow`             | 🚦 block                          |
| 6   | Apply the smallest change            | the owning skill                 | the diff                          |
| 7   | Verify                               | `debugging`                      | typecheck, lint, the spec twice   |
| 8   | Report                               | `ai-native-workflow`             | 📦 block                          |

## Flows

### Add a UI test

1. `add-test` — state the behaviour and the journey.
2. `playwright-mcp` — inspect the page and the requests. Record the hooks.
3. `page-objects` — extend the page object, with an accessor per element.
4. `selectors` — check the locator: `data-test`, then role, then label.
5. `test-standards` — spec shape, `@tag`, data from `test-data/`.
6. `fixtures` — only if a fixture is missing.
7. Run: `npx playwright test <spec> --retries=0`, twice.

**Done**: the spec fails without the change, passes with it, and the diff is
explainable line by line.

### Add an API test

1. `api-testing` — read the coverage matrix, call the endpoint.
2. `type-safety` — add or extend a strict schema.
3. Write the spec in `tests/app/api/`, tag `@api`.
4. Run: `npm run test:api`, twice.

**Done**: the status and the parsed body are asserted; the token comes from the
setup project, not from a login inside the spec.

### Investigate a failure

1. `debugging` — read the error and the trace.
2. State one hypothesis, and the evidence that would confirm it.
3. Inspect: DOM, requests, or the API response.
4. Classify: test defect, data change, or product behaviour.
5. Fix the smallest cause, then re-run only that spec.

**Done**: the cause is named, and the failure does not come back in two runs.

### Change a rule or a doc

1. `ai-native-workflow` — route and propose.
2. Edit the owner: `AGENTS.md` for agent rules, `README.md` for humans,
   `.agents/skills/**` for the skills.
3. `npm run check:skills` — index, shape, links, budget.

**Done**: one source of truth per rule; the checks pass.

### Change config, an enum, or test data

1. `fixtures` — env and config rules.
2. `type-safety` — enum and schema rules.
3. `test-standards` — where a data table lives.
4. Run typecheck and the affected specs.

**Done**: no literal in a spec, no secret in the repo, one place per value.

## Reply markers

| Marker  | Meaning                                  |
| ------- | ---------------------------------------- |
| ❓      | A question to the human                  |
| 📋      | A proposal, with confidence and unknowns |
| 🚦      | A gate: approval or a decision           |
| ⛔      | Blocked: evidence or access missing      |
| ✅ / ❌ | A check result                           |
| 📦      | The final report                         |

## Gates

| Gate    | Command                           | Where                      |
| ------- | --------------------------------- | -------------------------- |
| Types   | `npm run typecheck`               | pre-commit, CI             |
| Lint    | `npm run lint`                    | pre-commit, CI             |
| Format  | `npm run format:check`            | pre-commit via lint-staged |
| Skills  | `npm run check:skills`            | pre-commit, CI             |
| Version | `npm run check:version`           | CI                         |
| Tests   | `npx playwright test --retries=0` | CI                         |

The checks are the contract. A change that cannot pass them is not done.
