# Decisions log

Newest first. One line per decision: date — decision — why.

## 2026-12-10: Look B chosen; plate colours moved into the logo palette
- George chose **look B**, the gradient one. Look A, the long-press switch and its hint text are removed (test UI-HOME-05 retired).
- Chest red and legs yellow clashed with the logo, so the plates now follow the teal → blue → violet palette: **chest lilac #D8B4FE (George, 10 Dec: rose rejected; lilac is a lighter violet than arms), back blue #4D8DFF, legs cyan #22D3EE, shoulders green #3FD08A, arms violet #B07CFF**. Checked for contrast on the background (all ≥ 6:1) and for being clearly different from each other.
- The dots before exercise names use the same plate colours (test UI-LIST-08). Success now uses the teal accent instead of the shoulders green, and chart series 1 and 3 follow the plates.

## 2026-12-09: Design pass (George's first-device feedback)
- The Home header uses the real logo lockup (transparent, @3x: `brand/logo/kroton-logo-header.png`) plus the uppercase tagline, over a soft glow.
- Two looks to compare on the iPhone: **A (default, subtle)**, a navy glow with neutral cards, and **B (bolder)**, a teal → blue → violet glow, blue-tinted card edges, a violet-edged earned chip, and a teal → blue Save button. Long-press the logo to switch (not saved between launches). George picks one; then the other is removed along with the switch and its hint.
- Teal stays the only action colour, and plate colours never change (test UI-HOME-06).

## 2026-12-09: Test library and reports
Four layers (logic, screens, journeys with Maestro, a manual iPhone checklist), test IDs per feature area (`docs/testing/features.json`), and new vs regression counted against the last release (`docs/testing/baseline.json`). Every PR gets a report comment plus an Excel report artifact. Spec fix: no deload when every set reached repMax ("earned it" wins). See `docs/testing/strategy.md`.

## 2026-12-08: "Today's target" progression rule
Double progression, 8–12 default range, weight step by equipment (barbell 2.5 / dumbbell 2 / machine 5), hold the weight on a miss, deload −10% after 3 sessions without progress, hold the weight after a break of more than 21 days. Full spec: `docs/progression.md`.

## 2026-12-08: Analytics and privacy
Firebase Crashlytics plus Google Analytics for Firebase, with analytics opt-in and a switch in Settings. Apple Health is write-only. Support contact: support@equinoxtech-consulting.com. The privacy policy at equinoxtech-consulting.com/kroton/privacy/ commits the app to: in-app account deletion (data removed within 30 days), data export, an analytics switch, and Firebase in an EU region.

## 2026-12-08: First build (docs/prompts/01-first-build.md)
- Expo SDK 58, Expo Router (routes in `app/src/app/`), expo-sqlite, Zustand, Jest (jest-expo). Only Expo Go modules; no paid or native-only dependency.
- A workout is every set logged on one local calendar day. "Finish workout" on Home shows the summary; there is no start/stop yet.
- The kg reel steps by equipment (barbell 2.5, dumbbell 2 per hand, machine/cable 5, bodyweight added weight 2.5), as `docs/progression.md` says. This replaces "2.5 kg steps" in CLAUDE.md.
- Default equipment for the 30 default exercises is in `app/src/data/catalog.ts` (weighted dips and pull-ups are bodyweight with added weight). The user can change equipment and rep range (6–10, 8–12, 10–15, 12–20) on the exercise screen.
- Progression details the spec leaves open: (a) deload: the oldest of the last 3 sessions counts as "no progress" if it did not beat the session before it, or if there is none; (b) pure bodyweight (0 kg): one more rep on the weakest set, no cap, no deload or weight jump; (c) "earned it" from an off-step weight goes to the next multiple of the step.
- "Target hit" = at least one set today at ≥ the target weight and ≥ the target reps. "New PB" needs an earlier best to beat, and it outranks "Target hit".
- The safety note shows at the bottom of every exercise screen until Settings → About exists.
- The theme reads `brand/tokens.json` directly (Metro watches `brand/`), so there is no copy to drift.
- A web build with localStorage storage exists only for previews and screenshots; the iPhone app uses SQLite.
- iOS bundle id proposed: `com.equinoxtech.kroton`. Confirm before the first EAS build: it can't change after the App Store listing.
- The Expo project belongs to the Expo organization `equinoxtech-consulting-apps` from the start (not a personal account); CI publishes with a robot user's token.
- Expo Go previews come from EAS Update, published by a GitHub Action with an `EXPO_TOKEN` secret (`runtimeVersion` policy `sdkVersion`, so Expo Go can load it). Cloud sessions can't reach Expo's servers, so a tunnel from them isn't possible.
- English only for now; all strings are in `app/src/i18n/en.json`, with `.one`/`.other` plural keys, ready for `el.json`.

- 2026-12-07 — Final logo: bold italic K with horns (Milo's calf → bull), teal stem, teal → blue → violet gradient on black; app accent changes from orange to teal #2DE2C4 — George's choice after several rounds; files in brand/logo/.

- 2026-12-05 — Start GitHub, Expo and Firebase on George's personal accounts; move to Equinoxtech later (repo transfer, Expo project transfer, Firebase owner change). Apple Developer account is Equinoxtech from the start.
- 2026-12-05 — Development in the cloud only (Claude Code on the web + Expo EAS builds + testing on iPhone); no code on the corporate Mac.

- 2026-12-05 — Monorepo on GitHub with CLAUDE.md as the shared rulebook; Kroton design system in Claude is the source of `brand/tokens.json` — keeps app, site and marketing consistent.
- 2026-12-04 — App name "Kroton", subtitle "Progressive Overload" — Milo of Kroton story; "Croton" avoided (houseplant, toxic oil); many overload-related names already taken.
- 2026-12-04 — Publisher: Equinoxtech Ltd (organization Apple Developer account, D-U-N-S needed).
- 2026-12-04 — v1 is free: no ads, no purchases. Monetization decided after first results.
- 2026-12-04 — Small v1, fast updates: weekly summary and widget move to v1.1.
- 2026-12-04 — New domain for the app (e.g. kroton.app) for privacy policy, support and landing page.
- 2026-12-04 — Development by George with Claude Code. Corporate Mac not to be used for this project; Claude Code on the web + Expo EAS cloud builds, or a personal Mac.
- 2026-11-25 — Expo/React Native, Firebase, optional login (Apple + Google), sets on reels, English + Greek, all countries.
