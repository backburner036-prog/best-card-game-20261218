# AGENTS.md — Layar Pinisi

Built by AKAS — Aksara Labs (https://aksaralabs.xyz). MIT licensed.

## What this is
A trick-taking card duel across nine Indonesian harbours: 60 cards, 5 suits, 9 captains, and a contract suit that is trump and changes every trick.

## Working here
- Read README.md first; it is the source of truth for how to run this.
- Run/verify: `python3 -m http.server 8000 --directory game`, then open http://localhost:8000/ in a desktop browser.
- Keep changes small and honest: no invented features, demos, or metrics.
- Never commit secrets: no API keys, tokens, passwords, or private keys.
  Configuration belongs in environment variables or a local, git-ignored
  `.env` (see `.env.example` where present).
- Update CHANGELOG.md (Unreleased) and FAQ.md when behaviour or setup changes.
- CI must be green before merging.
