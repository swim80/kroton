# App Store checklist (before every submit)

## Guidelines most likely to matter
- [ ] 2.1 Completeness: no placeholders, no crashes, every button works; demo works without login.
- [ ] 4.2 Minimum functionality: native feel (reels with haptics, Health, reminders), not a web wrapper.
- [ ] 4.8 Login services: Sign in with Apple offered next to Google.
- [ ] 5.1.1 Privacy: privacy policy URL in the app and in App Store Connect; only data we need.
- [ ] 5.1.1(v) Account deletion available in Settings, deletes server data.
- [ ] 5.1.3 Health: Health data used only for the feature described, never for ads; clear permission text (`NSHealthUpdateUsageDescription`).
- [ ] Notifications: ask permission in context (after the user opts into reminders), not at first launch.

## App Store Connect
- [ ] Name "Kroton", subtitle "Progressive Overload", category Health & Fitness
- [ ] Description, keywords, promo text — EN and EL (`marketing/store-listing/`)
- [ ] Screenshots 6.9" (and 6.5" if required), app icon 1024×1024
- [ ] App Privacy questionnaire matches what the app actually collects
- [ ] Age rating questionnaire
- [ ] Trader status (EU): Equinoxtech contact details
- [ ] Support URL, marketing URL, privacy policy URL on kroton.app
- [ ] Review notes: "No login needed. Health is optional and writes completed workouts only."
