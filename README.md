# CryptoTrade Pro

Live crypto trading and analytics dashboard built with Vite, React, TypeScript, shadcn/ui, and Recharts.

## Features

- Live public market data from Binance (`data-api.binance.vision`) with CoinGecko fallback
- In-memory and `localStorage` caching, 15s ticker refresh, and stale-data fallback
- Pair switching across BTC, ETH, SOL, BNB, XRP, ADA, DOGE, and AVAX vs USDT
- Real RSI (14), MACD (12, 26, 9), SMA 20/50, EMA 12/26, and Bollinger Bands from OHLCV candles
- Deterministic Buy/Sell/Neutral signals with confidence and plain-language explanations
- Paper-trading engine with market and limit orders, 0.1% fees, and a persistent 10,000 USDT wallet
- Hebrew RTL feedback modal (`שלח משוב`) with 1–5 stars, categories, and on-device review

## Run locally

```sh
npm i
npm run dev
```

## Scripts

- `npm run dev` — start the Vite dev server
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm test` — unit tests for indicators, signals, paper trading, and feedback storage

Paper balances, open orders, and trade history are stored in the browser under `coin-quest-paper-wallet-v1`. Use **Reset Portfolio** to restore the starting 10,000 USDT wallet.

UX feedback is stored only on the current device under `coin-quest-feedback-v1`. There is no backend, so entries stay local until they are exported or deleted.

## iOS (Capacitor)

The native wrapper lives in `ios/App` with bundle id `com.termin.coinquestlounge`.

```sh
npm run build
npx cap sync ios
npx cap open ios
```

GitHub Actions workflow `.github/workflows/ios-testflight.yml` can be started manually. Leave `sign_ios` and `upload_testflight` as `false` for an unsigned archive, or set them to `true` after adding the Apple signing and App Store Connect secrets.
