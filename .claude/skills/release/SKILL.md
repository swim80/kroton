---
name: release
description: Build a new Kroton version and send it to TestFlight (or prepare an App Store submit). Use when George says "release", "new build", "send to TestFlight" or "submit".
---

# Release Kroton

1. Make sure the working tree is clean and on `main`; pull latest.
2. Run typecheck, lint and `npm run test:ci` in `app/`, then `python3 scripts/test_report.py … --label v<version>`. Stop and report if anything fails. Share the report summary with George (new vs regression tests, coverage).
   Before TestFlight goes to testers: run the Maestro journeys (when available) and send George the **Manual checks** sheet from the Excel report.
3. Run the `app-store-reviewer` and `ui-guardian` subagents on changes since the last tag. Stop on any "fail".
4. Bump the version in `app/app.json` (patch for fixes, minor for features) and the iOS build number.
5. Write release notes in English and Greek to `marketing/release-notes/<version>.md` (3–5 short lines, user language, no jargon).
6. Build and upload: `cd app && eas build --platform ios --profile production --auto-submit` (TestFlight). For App Store review, George submits in App Store Connect after testing.
7. Update `docs/testing/baseline.json` (`release`, `date`, and `ids` = every current test ID), so the next report counts only what's new after this release. Commit `chore(release): v<version>`, tag `v<version>`, push. The `Tests` workflow attaches the Excel report to the tag's run.
8. Report: version, build number, TestFlight status link, release notes.
