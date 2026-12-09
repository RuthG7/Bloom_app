# Bloom

A gentle, faith-based cycle companion for teens (13+) and women: track your cycle, learn what your body is doing in each phase, and receive a daily encouragement.

## Principles

- Gentle, never alarming
- True and evidence-based
- Safe by default: no ads, no data selling, data stays on the phone
- Encouraging, not prescriptive

## Stack

Expo (SDK 58) + TypeScript, Expo Router, react-native-svg, expo-sqlite (on-device only). No backend.

Requires Node 22 (`nvm use` reads `.nvmrc`).

## Run it

```bash
nvm use
npm install
npx expo start
npm test        # cycle engine tests
```

Scan the QR code with your iPhone camera to open it in **Expo Go**, or press `w` to open it in a web browser.

## Project layout

```
src/
  app/            screens (Expo Router: every file is a route)
    (tabs)/       Today, Calendar, Learn, Me
  components/     shared UI (BText, Screen, CycleRing, ...)
  content/        encouragements and guidance (draft, needs review)
  data/           on-device SQLite storage and the CycleProvider
  domain/         pure logic: dates, phases, the cycle engine (tested)
  theme/tokens.ts Lavender & Dusk design tokens
```

## Build phases

1. Skeleton: tabs, theme, Today screen ← **done**
2. Cycle core: log periods, cycle engine with tests, calendar ← **done**
3. Today + daily check-in
4. Encouragements library + Learn
5. Polish and safety: onboarding, Face ID lock, delete all data

## Content note

Verses are from the World English Bible (public domain). All health guidance is a draft and must be reviewed by a clinician before release.
