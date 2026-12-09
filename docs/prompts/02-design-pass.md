# Prompt 02: design pass (George's first-device feedback)

> George: in Claude Code, type **"Do docs/prompts/02-design-pass.md"**.

Read `CLAUDE.md`, `brand/tokens.json`, `brand/logo/`, `docs/testing/strategy.md`, and the screenshots in `docs/screenshots/01-first-build/`.

## George's feedback (2026-12-08, on his iPhone)
1. The K logo and the "Kroton" name look off in the Home header.
2. The layout colours don't match the logo (teal → blue → violet).

## Do
1. **Home header**: use the real logo from `brand/logo/` (the K mark plus the KROTON wordmark, or the horizontal lockup), crisp at @3x, correctly sized and aligned. Don't type "Kroton" in a font as a substitute for the wordmark.
2. **Colour harmony**: keep near-black and the single teal action per screen. Bring in the logo's blue and violet only as quiet supporting tones that tie the app to the logo, for example:
   - surface tints or borders with a slight blue/violet cast
   - the header area
   - progress or chart accents
   - the "earned it ▲" moment
   Never use them on plate colours (those keep their fixed meaning). Propose **two options** (A: subtle, B: bolder), each with screenshots of Home, the exercise list and the log screen. Make **A** the default and put **B** behind a single theme flag so George can try both in Expo Go.
3. If the design rules in `CLAUDE.md` need to change, update them and log the change in `docs/decisions.md`.
4. Run the `ui-guardian` agent on the result.

## Tests (required, see `docs/testing/strategy.md`)
- Add screen tests for Home (`UI-HOME-…`): the logo is rendered, the five groups are in the right order with their plate colours, and "Finish workout" appears only after sets are logged.
- All existing tests must still pass. The PR's test report must show the new tests as **New** and the rest as **Regression**.

## Deliver
- A PR to `main` with before/after screenshots for options A and B, and a short note on what changed.
