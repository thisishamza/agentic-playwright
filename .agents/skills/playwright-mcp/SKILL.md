---
name: playwright-mcp
description: Inspect the live Toolshop DOM and requests before adding or changing selectors or waits. Prefer the available Playwright MCP tools; use an explicit Playwright exploration script when MCP is unavailable.
---

# Live application exploration

Live evidence is required. A screenshot or a remembered selector alone is not enough.

## Critical rules

- **Check the tool list first.** Do not assume a browser tool name or parameter exists.
- **A screenshot is not evidence of the DOM.** Read attributes and requests too.
- **Exploration is not a test run.** Never report an exploratory visit as a pass.
- **No speculative selectors.** If the browser is blocked, report the gap.

## Choose the available tool

- Inspect the actual browser tools and their schemas in this session. Do not assume tool names, `browser_find`, or parameter names from other assistants exist here.
- `.mcp.json` configures the Playwright MCP server for this project. A server entry does not prove a working connection; check the tools first.
- If MCP is unavailable, use an explicit standalone Playwright exploration script. Say that it is exploration, not a test run.
- If neither path works, report the URL, operation, error, and missing evidence. Do not write speculative selectors.

## Collect evidence

1. Open the relevant page in a fresh context. Authenticate only when the journey requires it; cart browsing is not automatically an authenticated flow.
2. Inspect `data-test` attributes and the accessibility tree. Text content and `aria-label` alone are not a complete accessible-name calculation.
3. Verify exact product names and locator uniqueness. Record the matching count for identity-sensitive actions.
4. Inspect the request method, path, and response alongside the rendered outcome before designing a wait. Register response waits before acting.
5. Trigger only feedback states relevant to the task and to authorized mutations. Exploring a page does not by itself authorize placing an order or creating or deleting accounts.
6. Record observed hooks, roles, exact messages, requests, and limitations. Never label an exploratory visit as a passing application test.

For hook enumeration, evaluate this browser-side expression through the available tool:

```javascript
Array.from(document.querySelectorAll('[data-test]')).map(el => ({
  testId: el.getAttribute('data-test'),
  tag: el.tagName.toLowerCase(),
  roleAttribute: el.getAttribute('role'),
  ariaLabel: el.getAttribute('aria-label'),
  text: el.textContent?.trim().slice(0, 100)
}))
```

Use `../selectors/SKILL.md` when choosing locators. Respect browser and network approval boundaries; do not disable sandboxing to hide setup failures.
