# Product spec — Kroton v1

## Who it is for
Gym-goers who train with weights several times a week and want to progress without a complicated app. First market: Greece (EN + EL), available worldwide.

## Core loop
1. Open app → pick a category (Chest, Back, Legs, Shoulders, Arms).
2. Pick an exercise → see Best, Last time and Today's target.
3. Spin the kg and reps reels (they start at last time's numbers) → Save set. Repeat for more sets.
4. Beat the best → "NEW RECORD" moment.
5. Progress tab: lines for the 6 most-logged exercises of a category, over 1M/3M/6M/1Y, as score (kg) or % change.

## Screens
- **Home / Log:** barbell (plates light per group trained today), weekly streak, sessions this month, five category tiles.
- **Category:** exercise list with best and last date, "+ Add exercise" (name, category).
- **Exercise:** stats (Best, Last time, Today's target — tap to set reels), two reels, live score vs best, Save set, today's sets, history with delete + undo, rename/remove for custom exercises.
- **Progress:** category chips, period chips, mode toggle, chart, legend rows with start → now and % change (tap to hide).
- **Calendar:** month grid with plate-colour dots per group, streak, export to Excel/CSV.
- **Settings:** account (sign in with Apple/Google, sign out, delete account), units (kg/lb), reminders, Apple Health toggle, language, privacy policy, support.
- **Onboarding (3 screens max):** the Milo story in one line, how the reels work, optional reminders and Health permission.

## Default exercises
- Chest: Bench press, Incline bench press, Dumbbell press, Machine chest fly, Cable crossover, Weighted dips
- Back: Lat pulldown, Seated cable row, Barbell row, Weighted pull-ups, T-bar row, Deadlift
- Legs: Squat, Leg press, Romanian deadlift, Leg extension, Leg curl, Calf raise
- Shoulders: Overhead press, Dumbbell shoulder press, Lateral raise, Rear delt fly, Front raise, Shrugs
- Arms: Barbell curl, Dumbbell curl, Hammer curl, Triceps pushdown, Skull crushers, Overhead triceps extension

## Rules and formulas
- Score (est. 1RM, Epley): `kg × (1 + reps/30)`; reps = 1 → kg; kg = 0 → reps.
- Best = highest score ever for that exercise. A set beats best if its score is higher.
- Today's target: from the best set — reps < 12 → same kg, reps + 1; else kg + 2.5, same reps.
- Weekly streak: consecutive ISO weeks with ≥ 1 workout.
- Units: stored in kg; lb shown converted (1 kg = 2.20462 lb), lb reel in 5 lb steps.

## Data
- Local-first (SQLite). Optional account syncs to Firestore under `users/{uid}/…`.
- Firestore rules: a user reads and writes only their own documents.
- Delete account removes the Firebase Auth user and all their Firestore data.
- Import: George's existing Lift Log data (JSON export from `legacy/lift-log-web`).

## Out of scope for v1
Ads, purchases, social/friends, programs/templates, rest timer, Apple Watch, Android.
