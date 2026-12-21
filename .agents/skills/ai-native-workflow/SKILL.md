---
name: ai-native-workflow
description: The entry point for every non-trivial task in this repo — routes the request to the owning skill, explores before proposing, and stops at a confidence-scored proposal before any edit. Use first on any task that touches more than one file, any new test or page object, any rule or doc change, and again after a context compaction. A one-line fix, typo, or single import goes in direct mode.
---

# AI-native workflow

## Critical rules

- **Read this skill first on a non-trivial task.** It routes; it does not do the work.
- **Explore before you propose.** UI work needs live evidence; API work needs the live response or the contract. No proposal on guesses.
- **Every proposal states `Confidence: <1-10>`, `Rationale`, and `Unknowns`.** Below 5, stop and ask the human for the missing input. Do not plan around a guess.
- **Only a human answer approves an edit.** A question, a multiple-choice answer, or a review comment is input, not approval.
- **Each reply block leads with its marker.** ❓ question, 📋 proposal, 🚦 gate, ⛔ blocked, ✅ / ❌ result, 📦 report. A terse style shapes prose only, never the markers or block fields.
- **One task per change.** Do not fold an unrelated fix into the diff.
- **Direct mode** is for a typo, a one-line fix, or a single import: verify the premise, apply, report.

## Routing

| The request is about | Read first |
|---|---|
| A new test or journey | `add-test`, then `test-standards` |
| A page object or a locator | `page-objects`, `selectors` |
| A fixture, storage state, or the test entry point | `fixtures` |
| A pure function or the price parser | `helpers` |
| An API spec, an endpoint, a schema | `api-testing`, then `type-safety` |
| A route, message, endpoint or storage path | `selectors` (enums section), `type-safety` |
| An environment value or a config property | `fixtures` (sources of truth), `debugging` |
| A failing or flaky test | `debugging` |
| A page to inspect, no code change | `explore-page`, `playwright-mcp` |

## The universal spine

1. **Restate** the task in one sentence and name the files it will touch.
2. **Route** with the table above and read the owning skill.
3. **Explore** the live page, the live API, or the current source. Record what you saw.
4. **Propose**: steps, files, assertions, `Confidence`, `Rationale`, `Unknowns`.
5. **Wait** for the human answer. Below confidence 5, ask first.
6. **Apply** the smallest change that meets the request.
7. **Verify**: `npm run typecheck`, `npm run lint`, the affected test twice without retries.
8. **Report**: files changed, what you checked, what you could not check.

## Confidence gate

```text
📋 Proposal — <one line>
Confidence: 7/10
Rationale: <why this is likely right, with the evidence>
Unknowns: <what would change the plan>
Steps: <files and checks>
```

- **8-10**: evidence is direct; apply after approval.
- **5-7**: evidence is partial; name the gap and the cheapest way to close it.
- **1-4**: do not propose a plan. Ask the one question that unblocks it.

## Reply markers

| Marker | Block |
|---|---|
| ❓ | A question to the human |
| 📋 | A proposal, before any edit |
| 🚦 | A gate: approval needed, or a decision between options |
| ⛔ | Blocked: evidence or access is missing |
| ✅ / ❌ | Result of a check or a run |
| 📦 | Final report |

See `references/conversation-contract.md` for the full contract.

## See also

- `references/conversation-contract.md` — the reply contract in full
- `.agents/skills/add-test/SKILL.md` — the end-to-end task flow
- `.agents/skills/debugging/SKILL.md` — the failure flow
- `AI-WORKFLOWS.md` — the step map for each common task
