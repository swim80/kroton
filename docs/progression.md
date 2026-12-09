# "Today's target": progression rule

Decided by George on 2026-12-08. This file is the source of truth: build exactly this, and change it only with George's approval (log any change in `docs/decisions.md`).

## Model: double progression

Each exercise has a **rep range** and a **weight step**. The user adds reps at the same weight until **every working set** reaches the top of the range. Next session the weight goes up one step and reps go back to the bottom of the range.

## Per-exercise settings (editable in the exercise screen)

| Setting | Default |
|---|---|
| Rep range | **8–12** for every exercise |
| Weight step | Set by equipment: **Barbell +2.5 kg**, **Dumbbell +2 kg** (per hand), **Machine / Cable +5 kg**, **Bodyweight**: reps only (with added weight: +2.5 kg) |
| Working sets | The number of sets in the last session (default 3) |

## Inputs

For the exercise, take the **last session** S, meaning the most recent day it was logged.

- **W** = the working weight in S. If the sets in S used different weights, W is the weight used in the most sets; if that's a tie, the heavier one.
- **reps(W)** = the reps of each set done at W in S.

## Rules (evaluate in order)

1. **No history** → no target. The chip says *"Pick a weight you can lift 8–12 times"* (EL: *«Διάλεξε βάρος για 8–12 επαναλήψεις»*).
2. **Long break**: if S was more than **21 days** ago → target **W × min(reps(W))**. Chip: *"Welcome back: match last time"* (EL: *«Καλώς ήρθες πίσω: ίδιο με την προηγούμενη φορά»*).
3. **Deload**: if the last **3 sessions** were all at W and none of them made **progress** (see below) → target **round_down(W × 0.9, step) × repMin**. Chip: *"Deload: −10%, build back up"* (EL: *«Αποφόρτιση: −10%, και ξανά πάνω»*). The deload happens once; the next session is evaluated normally from the new weight. **Exception (added 2026-12-09):** no deload when every set at W reached repMax. In that case rule 4 (earned it) applies, so a user who keeps hitting the top without adding weight is told to go up, not down.
4. **Earned it**: if **every** set at W reached **repMax** → target **(W + step) × repMin**. Chip: *"▲ +2.5 kg: you earned it"* (EL: *«▲ +2.5 kg: το κέρδισες»*), using the exercise's own step.
5. **Below range**: if any set at W was **below repMin** → target **W × repMin** (hold the weight).
6. **Otherwise** (inside the range, not all at the top) → target **W × min(repMax, min(reps(W)) + 1)**, i.e. one more rep on the weakest set.

**Progress** means that, compared with the session before it, a session either used a heavier W, or did a higher **total reps at the same W**.

## Display and behaviour

- The target is shown as **one line**: `82.5 kg × 9`. The reels pre-fill to it, so a single tap saves.
- The user can always override it; the target never blocks saving.
- The Personal Best (PB) badge is separate from the target and unchanged.
- All weights are rounded to a multiple of the step. Dumbbell weights are per hand.
- Safety note (Settings → About, and the first time a target is shown): *"Targets are suggestions based on your logged numbers, not medical advice."*

## How the user sees it (keep it elegant)

The target is **per exercise, not per day**. The user decides what to train by opening a muscle group, so Kroton never needs to know their split.

1. **Exercise list**: one small chip per exercise, e.g. `80 × 11`. Use a teal `▲ 82.5 × 8` when more weight has been earned, and a muted chip for deload or welcome-back. No other numbers on the list.
2. **Exercise screen**: one quiet line, *"Last time 80 × 12/12/12 → today 82.5 × 8"*, with the reels pre-filled to the target.
3. **After saving a set**: a brief, subtle confirmation: ✓ *Target hit*, 🏆 *New PB*, or *11/12, keep going*. Fade it out; never use a modal.
4. **End of workout**: a one-card summary, *"3 of 5 targets hit · next time: bench +2.5 kg"*.

Principle: one number to aim for, shown where the user is about to lift, and no jargon ("double progression" never appears in the UI).

## Test cases (must pass)

| Last session (sets at W) | Range | Step | Expected target |
|---|---|---|---|
| none | 8–12 | 2.5 | no target, "Pick a weight…" |
| 80 kg: 12, 12, 12 | 8–12 | 2.5 | **82.5 × 8** |
| 80 kg: 12, 11, 10 | 8–12 | 2.5 | **80 × 11** |
| 80 kg: 9, 8, 7 | 8–12 | 2.5 | **80 × 8** (rule 5) |
| 20 kg DB: 12, 12, 12 | 8–12 | 2 | **22 × 8** |
| 45 kg machine: 12, 12 | 8–12 | 5 | **50 × 8** |
| 80 kg ×3 sessions, totals 30 → 30 → 29 | 8–12 | 2.5 | **70 × 8** (deload: 80 × 0.9 = 72, rounded down to 70) |
| 80 kg: 12, 12, 12, logged 30 days ago | 8–12 | 2.5 | **80 × 12** (rule 2 wins over rule 4) |
| sets at 80, 80, 77.5 | 8–12 | 2.5 | W = 80 (most sets) |
| 80 kg ×3 sessions, all 12, 12, 12 (no weight added) | 8–12 | 2.5 | **82.5 × 8** (earned wins over deload) |

