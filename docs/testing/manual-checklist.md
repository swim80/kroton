# Manual checks on a real iPhone (every TestFlight / App Store release)

Only for what automated tests can't cover: the feel of the reels, haptics, iOS permissions, Health and notifications. The test report copies this table into its **Manual checks** sheet, so George can fill in the results in Excel.

Add a row when a feature ships that needs the real device. Never renumber or reuse an ID.

| ID | Do | Expect |
|---|---|---|
| MAN-01 | Fresh install, open the app with airplane mode on | Home shows 5 muscle groups; everything works offline |
| MAN-02 | Chest → Bench press → spin both reels quickly | Smooth scrolling (no stutter), a light haptic tick on each value, numbers never wrap |
| MAN-03 | Save a set that hits the target | Subtle "✓ Target hit" fades out by itself; no pop-up |
| MAN-04 | Save a set heavier than any before | "🏆 New PB" shows instead of "Target hit" |
| MAN-05 | Edit then delete a set from Today's sets | The list and the target chip update immediately |
| MAN-06 | Force-quit the app and reopen | All sets and custom exercises are still there |
| MAN-07 | Finish workout | One-card summary: "x of y targets hit · next time …" |
| MAN-08 | Turn on Settings → Accessibility → Reduce Motion | Animations are reduced; the app still works |
| MAN-09 | Turn on the largest text size (Dynamic Type) | Text stays readable and buttons are still tappable |
| MAN-10 | Use the app with one hand between sets, gym gloves on if possible | Every main action is reachable and big enough (≥ 44 pt) |
| MAN-11 | On Home, hold the logo to switch look A ↔ B and browse Home, Chest, Bench press in each | The logo is crisp; the colours feel like the logo; Save stays readable; pick A or B |
