# Prompt 01: first build (core logging slice)

> George: in Claude Code, type **"Do docs/prompts/01-first-build.md"**.

Read `CLAUDE.md`, `docs/product-spec.md`, `docs/progression.md` and `brand/tokens.json` first.

## Goal
The first working slice of Kroton that George can use at the gym on his iPhone. Offline only: no login, no Firebase, no Apple Health yet.

## Build
1. **Project**: a new Expo app in `app/`. Use the latest stable SDK, TypeScript, expo-router and local storage with `expo-sqlite`. Wire the theme to `brand/tokens.json` (near-black background, teal accent, plate colours per muscle group). Use the app icon from `brand/logo/`.
2. **Progression engine**: `app/src/progression.ts`, a pure function that implements `docs/progression.md` exactly, with unit tests (Jest) covering every test case in that file. Every test must pass.
3. **Screens**:
   - **Home**: the five muscle groups (Chest, Back, Legs, Shoulders, Arms) as large cards, each in its plate colour.
   - **Exercise list** (per group): 6 default exercises each, from the product spec. Each row shows the "Today's target" chip, as described in the "How the user sees it" section of the progression spec. Include an "Add exercise" action (name and equipment type).
   - **Exercise / log screen**: the line "Last time … → today …", two reels (reps, kg) pre-filled to the target with steps by equipment, and "Save set". After saving, show subtle feedback (✓ target hit / 🏆 new PB / x of y), never a modal. Also show the list of today's sets, with edit and delete.
   - **End of workout**: a one-card summary ("3 of 5 targets hit · next time …").
4. **Quality**: keep it elegant and minimal. Large tap targets for use between sets, haptics on reel ticks and on save, English only for now with all strings in one i18n file, ready for Greek.

## Deliver
- Work on a branch, commit in small steps, and open a PR to `main` with screenshots or a short description of each screen.
- Show me how to open the app on my iPhone with **Expo Go**. If a tunnel isn't possible from this environment, set up **EAS Update** and tell me exactly what to create (an Expo account or token) and where to scan.
- Update `docs/roadmap.md` checkboxes and add any decisions to `docs/decisions.md`.
- Ask me before adding any dependency that needs a paid account or native code outside Expo Go.
