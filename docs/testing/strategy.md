# Kroton test strategy

Goal: on every change, George can see **how much of the new work is tested** and **that nothing that worked before broke**.

## Four layers

| Layer | Tool | What it checks | When it runs |
|---|---|---|---|
| 1. Logic (unit) | Jest | Rules and calculations: today's target, PB, feedback, summary, storage | Every PR, every push to `main`, every release tag |
| 2. Screens | Jest + React Native Testing Library | Each screen shows the right things and responds to taps | Same as above |
| 3. Journeys (end-to-end) | Maestro on the iOS simulator *(planned, with the first EAS simulator build)* | Whole flows, e.g. open → Chest → Bench → save set → finish workout | Before every TestFlight release |
| 4. Manual on iPhone | `docs/testing/manual-checklist.md` | Only what can't be automated: feel of the reels, haptics, permissions, Health, notifications | Every TestFlight / App Store release |

## Test IDs: the link between features and tests

- Every automated test title starts with an ID: `[TGT-07] …`. The area (`TGT`) must be listed in `docs/testing/features.json`, together with its feature, spec and source files.
- IDs are **never renumbered or reused**. A new test takes the next free number in its area.
- CI fails if a test has no ID, an unknown area, or a duplicate ID.

## New vs regression

- `docs/testing/baseline.json` lists the test IDs that existed at the **last release**.
- In the report, a test that isn't in the baseline is **New** (it tests this change). Every other test is **Regression**. **All** tests run every time.
- The `release` skill updates the baseline after each release.

## The rule for every PR (enforced by `CLAUDE.md` and the `tester` agent)

1. **A new feature** adds tests for its rules and for its screen, plus a manual-check row if it needs the real device.
2. **A bug fix** first adds a test that reproduces the bug (it fails), then fixes the bug (it passes). The test stays forever as regression.
3. All tests pass, and coverage of the touched area doesn't go down.

## The report George sees

- **On every PR**: an automatic comment, *"✅ PASS: 45/45 · 15 new · 30 regression · coverage …"*, with a table by feature and the list of new tests.
- **On every run**: the Excel file `test-report` (GitHub → Actions → the run → Artifacts) has four sheets:
  - **Summary**: per feature, the number of tests, new, regression, passed, failed and line coverage %.
  - **Tests**: every test with its ID, whether it's new or regression, its result and what it checks.
  - **Coverage**: per source file.
  - **Manual checks**: the iPhone checklist, with empty Result and Notes columns to fill in.
- **On a release tag** (`v1.0.0` …): the same report, labelled with the version. Keep it with the release notes.
