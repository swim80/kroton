# app/

The Kroton iOS app: Expo SDK 58 (React Native) + TypeScript, Expo Router, expo-sqlite, Zustand. See `CLAUDE.md` for the rules.

## Layout

| Path | What |
|---|---|
| `src/app/` | Screens (Expo Router): `index` (home), `category/[id]`, `exercise/[id]`, `add-exercise` (sheet), `summary` |
| `src/progression.ts` | "Today's target", a pure function that implements `docs/progression.md` (tests: `src/progression.test.ts`) |
| `src/logic/` | Score (Epley), set feedback, workout summary, formatting |
| `src/data/` | Default exercises, SQLite storage (`db.ts`); `db.web.ts` is a localStorage copy used only for browser previews |
| `src/store/` | Zustand store, the only thing screens talk to |
| `src/components/` | Reel, chips, buttons, feedback line |
| `src/theme.ts` | Reads `../brand/tokens.json`: the only source of colours, type, spacing, radii |
| `src/i18n/en.json` | Every user-facing string (Greek `el.json` comes next) |

## Commands

```bash
npm install
npm run typecheck && npm run lint && npm test
npx expo start          # then scan the QR with the iPhone camera (Expo Go)
```

## Open it on an iPhone with Expo Go (EAS Update)

The cloud sessions can't reach Expo's servers, so a GitHub Action publishes the app instead
(`.github/workflows/eas-update.yml`, on every push to `main` or a `claude/**` branch that touches `app/`).

One-time setup:

1. The project lives in the Expo organization `equinoxtech-consulting-apps` (`owner` in `app.json`).
2. On expo.dev: organization settings → Access tokens → Add robot. Name it `github-actions`, role Developer,
   then create a token for it and copy it.
3. On GitHub: `swim80/kroton` → Settings → Secrets and variables → Actions → New repository secret.
   Name: `EXPO_TOKEN`, value: the token.
4. GitHub → Actions → "EAS Update (preview)" → Run workflow (or push a commit). The app is linked to the
   expo.dev project `59791b59-ab4f-43ef-8ea8-fb184574370c` (`extra.eas.projectId` in `app.json`).
5. On the iPhone: install **Expo Go** from the App Store and sign in with an Expo account that is a member of the organization.
6. On expo.dev: Projects → kroton → Updates → open the latest update on branch `preview` → "Preview" and
   scan the QR code with the iPhone camera. It opens in Expo Go.
