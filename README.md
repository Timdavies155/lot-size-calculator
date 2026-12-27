# Lot Size Calculator

Safety-first position sizing and trading journal for gold, BTC, forex,
synthetics (Volatility, Crash/Boom, Jump, Step, Range Break), crypto, oil and indices.
Built with Expo / React Native / TypeScript. By Tim (What If You by Tim).

**v1 scope:** calculator + on-device journal. Traders Connect comes later, only
with accounts, moderation, block/report and anti-scam rules — no fake profiles.

## Run locally
```bash
npm install
npm test          # calculator logic tests (Node built-in runner)
npm run typecheck # needs dependencies installed
npx expo start    # then open in Expo Go / Android emulator
```

## Build for Google Play
1. Create a Google Play developer account (identity + one-time fee — account owner only).
2. `npm i -g eas-cli && eas login && eas init` (fills the EAS project id in app.json).
3. Add app icon (1024x1024) and adaptive icon under `assets/`, reference them in app.json.
4. `eas build --platform android --profile production` → produces an `.aab`.
5. Play Console: create app, upload `.aab` to internal testing first, complete
   Data safety (v1: no data collected/shared; journal stays on device),
   content rating, target audience 18+, privacy policy URL, store listing
   (see `docs/play-store-listing.md`), screenshots, then production review.

## Safety / honesty rules
- Educational tool only. No financial advice, signals, or profit claims.
- Lot size always rounds **down** to the broker step; below-minimum warns, never forces.
- Example prices are labelled examples, not live quotes.
- Verify broker contract specs (especially synthetics) before trading.
- No credentials, account numbers or exact locations are collected. Ever.

## Structure
- `src/lib/instruments.ts` — instrument catalogue + contract specs
- `src/lib/calculator.ts` — pure sizing logic (unit tested)
- `src/lib/journal.ts` — AsyncStorage journal, stats, CSV export
- `src/screens/` — Calculator, Journal, Safety
- `docs/` — Play Store listing draft + privacy policy draft
