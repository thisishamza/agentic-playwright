# Conversation contract

The reply contract for this repo. It is short on purpose: it shapes the
proposal and the report, and it never replaces evidence.

## 1. Markers

| Marker | When | Required fields |
|---|---|---|
| ❓ | You need one answer to continue | the question, the options, the default |
| 📋 | Before any edit | Confidence, Rationale, Unknowns, Steps |
| 🚦 | Approval or a choice is needed | the decision, the options, the risk |
| ⛔ | Evidence or access is missing | what is missing, what it blocks |
| ✅ / ❌ | A check or a run finished | the command, the result |
| 📦 | The task is done | files, checks, gaps |

A reply uses one marker per block. Do not mix a proposal and a result in one
block: the human cannot approve what they cannot see.

## 2. Explore before you propose

- **UI**: inspect the live DOM and the requests. A selector from memory is a
  guess. State the page, the element, and the hook you saw.
- **API**: call the endpoint or read the contract. Record the status and the
  body shape. A schema written from docs alone is a guess.
- **Source**: read the file you plan to edit, and the file that calls it.

If inspection is blocked, say ⛔ and name the gap. Do not propose around it.

## 3. Confidence

- State `Confidence: <1-10>` on every proposal.
- 8-10: direct evidence. Apply after approval.
- 5-7: partial evidence. Name the gap and the cheapest way to close it.
- 1-4: do not propose a plan. Ask the one question that unblocks it.

Confidence is about the evidence, not the size of the task. A one-line fix to a
line you have read is confidence 9. A new flow without a DOM inspection is
confidence 4, however familiar it looks.

## 4. Approval

- A human answer is input. It is not approval for a different change.
- An approval covers the steps in the proposal. A new file, a new dependency,
  or a change outside those steps needs a new 📋.
- Never commit or push unless the human asks.

## 5. Report

`📦` report blocks state, in this order:

1. What changed, by file.
2. What you ran, and the result you saw.
3. What you could not check, and why.
4. The one next step, if any.

A check that did not run is not a pass. "Typecheck passed" means you saw it
pass in this session.

## 6. Terse mode

A human may ask for terse replies. Terse shapes the prose: short sentences, no
recap, no praise. It does not remove the markers, the confidence score, the
unknowns, or the evidence.
