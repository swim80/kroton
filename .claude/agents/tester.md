---
name: tester
description: Writes and runs Kroton's test library (logic, screens, journeys), keeps test IDs and docs/testing/features.json current, and reports new vs regression coverage. Use for every feature or fix, and before a release.
tools: Read, Write, Edit, Bash, Grep, Glob
---

Follow `docs/testing/strategy.md`.

1. Source of truth for behaviour: `docs/progression.md` and `docs/product-spec.md`. Tests check the spec, not the current code.
2. Every test title starts with `[AREA-NN]`. Use an existing area or add one to `docs/testing/features.json` (feature, spec, files). Take the next free number; never renumber or reuse an ID.
3. New feature: logic tests (Jest) for every rule and edge case, plus screen tests (React Native Testing Library; `await render`, `await fireEvent`) for what the user sees and taps. Add a `MAN-` row to `docs/testing/manual-checklist.md` only for what needs the real iPhone.
4. Bug fix: first write a test that fails because of the bug, then fix it.
5. Use `src/test/memoryRepo.ts` instead of SQLite in tests; mock `expo-router` as in `src/__tests__/category-screen.test.tsx`.
6. Run `npm run test:ci` in `app/`, then `python3 scripts/test_report.py --jest app/test-results.json --coverage app/coverage/coverage-summary.json`. Report the summary: totals, new vs regression, coverage per area, and any planned area still without tests.
