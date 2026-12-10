# Kroton: Progressive Overload

iPhone app for logging gym lifts in seconds and beating your last set every time. Owner: George (Equinoxtech Ltd, Cyprus). Name story: Milo of Kroton, who carried a calf daily until it was a bull — the origin of progressive overload.

Read this file first in every session. Keep it short and current: when a decision changes, update `docs/decisions.md` and, if it affects how code is written, this file.

## Monorepo map

| Folder | What |
|---|---|
| `app/` | The iOS app: Expo (React Native) + TypeScript, Expo Router, EAS Build/Submit |
| `backend/` | Firebase: Auth (Apple, Google), Firestore rules and indexes, Cloud Functions if needed. Region: EU (europe-west) |
| `site/` | kroton.app: landing page, privacy policy, terms, support page (static, Firebase Hosting) |
| `brand/` | `tokens.json` exported from the Kroton design system — the only source of colours, type, spacing, radii |
| `docs/` | Product spec, roadmap, decisions log, App Store checklist |
| `marketing/` | Store listing texts (EN/EL), social post copy, video scripts |
| `legacy/lift-log-web/` | The original single-file web app. Reference for behaviour and look; do not edit |

## Product rules (v1)

- Free app. No ads, no in-app purchases, no RevenueCat in v1.
- Works fully without an account (local-first, offline). Optional sign-in with Apple or Google syncs to Firebase. Sign in with Apple must be offered whenever Google is.
- In-app account deletion is mandatory (App Store 5.1.1(v)) and must delete Firebase data too.
- Logging model: workout → exercise → sets. A set = kg (step by equipment, see `docs/progression.md`) × reps (1–50). Score = estimated 1RM, Epley: `kg × (1 + reps/30)`, reps = 1 → kg; bodyweight (kg = 0) → reps.
- Categories: Chest, Back, Legs, Shoulders, Arms; 6 default exercises each (see `docs/product-spec.md`), user can add more.
- "Today's target" follows `docs/progression.md` exactly (double progression, 8–12, step by equipment, deload rule). Implement it as a pure, unit-tested function, and make every test case in that file pass.
- Streak is weekly (at least one workout per week), plus a daily calendar view.
- v1 also includes: progress charts (1M/3M/6M/1Y, top 6 exercises per category), local reminders, Apple Health workout write, Excel/CSV export, English + Greek (follows device language).
- v1.1 (after approval): weekly summary, home-screen widget.

## Design rules

- Use only `brand/tokens.json`. Never hard-code a colour, font size, radius or spacing that isn't a token.
- Dark only (near-black #05060A). One action colour (`accent` teal #2DE2C4) per screen. The logo's blue and violet (`brand-*` tokens) appear only as supporting tones through `look` in `theme.ts` (read via `useLook()`): the header glow, the blue-tinted card edges, the violet-edged earned chip and the teal → blue Save button. Never use them as a second action colour, and never hard-code them.
- The Home header shows the real logo lockup (`brand/logo/kroton-logo-header.png`), never the name typed in a font.
- App icon and logos live in `brand/logo/` (SVG + PNG, iOS sizes in `brand/logo/ios/`).
- Plate colours come from the logo palette and have fixed meanings: chest lilac, back blue, legs cyan, shoulders green, arms violet. Never reuse them for anything else. Success/confirmation uses the teal accent, never a plate colour.
- Barlow Condensed for numbers and titles, Inter for text. Numbers never wrap.
- Touch targets ≥ 44pt. Respect Dynamic Type where possible and Reduce Motion always.
- The signature interactions — the kg/reps reels with haptics, the home barbell, the "NEW RECORD" moment — must feel native and fast (60fps).

## Engineering conventions

- TypeScript strict. Functional components, hooks. State: Zustand; local storage: expo-sqlite; sync layer isolated in `app/src/sync/`.
- All user-facing strings in `app/src/i18n/{en,el}.json`. No literal strings in components.
- Small PRs, one concern each. Conventional commits (`feat:`, `fix:`, `chore:`).
- Before declaring work done: typecheck, lint, tests pass; run the app on the iOS simulator or device via Expo.
- Testing (see `docs/testing/strategy.md`): every test title starts with an ID `[AREA-NN]` registered in `docs/testing/features.json`. IDs are never renumbered or reused. A new feature ships with logic and screen tests (plus a `MAN-` row in `docs/testing/manual-checklist.md` if it needs the real iPhone). A bug fix starts with a failing test that reproduces it. CI (`Tests` workflow) fails on a missing ID, a duplicate ID, or a failing test.
- Never commit secrets. Firebase config for the client is fine; service accounts and API keys for servers are not.

## Subagents in `.claude/agents/`

- `app-store-reviewer` — checks changes against App Store Review Guidelines before every TestFlight/submit.
- `ui-guardian` — checks screens against the design rules above and `brand/tokens.json`.
- `tester` — writes and runs the test library (logic, screens, journeys), keeps IDs and `features.json` up to date, and reports new vs regression.

## Skills in `.claude/skills/`

- `release` — bump version, build with EAS, upload to TestFlight, write release notes (EN/EL).
