export type MarketDataSource = "binance" | "coingecko" | "cache";

export interface Ticker24h {
  symbol: string;
  lastPrice: number;
  priceChange: number;
  priceChangePercent: number;
  highPrice: number;
  lowPrice: number;
  volume: number;
  quoteVolume: number;
  marketCap?: number;
}

export interface Candle {
  openTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  closeTime: number;
}

export interface MarketSnapshot {
  tickers: Ticker24h[];
  source: MarketDataSource;
  fetchedAt: number;
  stale: boolean;
}

export interface KlineSnapshot {
  symbol: string;
  interval: string;
  candles: Candle[];
  source: MarketDataSource;
  fetchedAt: number;
  stale: boolean;
}
