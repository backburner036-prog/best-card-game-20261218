# best-card-game-20261218

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/backburner036-prog/best-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/backburner036-prog/best-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Layar Pinisi — 60 Cards, 5 Suits, 9 Captains, One Archipelago Duel.** A trick-taking card duel across nine Indonesian harbours, from Sunda Kelapa to Jayapura. The contract suit is trump and changes every trick, you must follow the led suit, and the signature **Tell-Tide Reading** mechanic keeps two of the captain's cards face up with a declared intent (TRUMP / SAVE HIGH / CHASE) — read the tell, counter it, and collect Counter-Tide +5.

- **60 cards**: 5 suits (Keris, Gong, Parang, Layar Pinisi, Gunung Api), values 1–12, wind-cost pips on every card. Suits differ by colour *and* shape, never text alone.
- **9 captains** with personalities and named abilities; **12 passive charms**; **4 modes** (Voyage, Quick Duel, Expert with one tell card, Daily Seed).
- **4 combo lanes**: Twin Currents, Sail Cut, Needle Thread, Harbour Set — plus Counter-Tide.
- Draft a Wind Card 1-from-3 between tricks, reasoned hints, localStorage stars/unlocks/save, synthesised gamelan pentatonic audio (WebAudio, no files), deal/slide/flip/snap animation with particles.
- Controls: click a card, or keys 1–8 to select, Enter to play, H hint, P pause, M mute.
- Static and offline: open `game/index.html` in a desktop browser; no network, no build step. All art is drawn in code — pinisi sails, harbour lanterns, a gunungan on the contract card.

## Run it

```sh
python3 -m http.server 8000 --directory game
# then open http://localhost:8000/ in a desktop browser
```

Headless checks: `?autotest=1` runs the play-test (25 assertions), `?shot=cover|title|victory|defeat` renders the deterministic screenshot scenes. `node main.ts` (Node 22) copies `game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR` (default `/output`) and writes `dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=szf4tywk&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
