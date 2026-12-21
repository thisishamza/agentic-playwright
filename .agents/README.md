# Skills

The skills in this folder are the source of truth. Codex, Cursor and GitHub
Copilot read them, and any editor can open them as plain Markdown.

- `AGENTS.md` holds the rules and the index of every skill.
- `scripts/check-skills.js` checks the index, the shape of each file, the
  relative links and the size of `AGENTS.md`.

```bash
npm run check:skills
```
