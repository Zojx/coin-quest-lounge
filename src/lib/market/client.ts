import { SUPPORTED_PAIRS, getPair } from "@/lib/symbols";
import { getCache, getStaleCache, setCache } from "@/lib/market/cache";
import type {
  Candle,
  KlineSnapshot,
  MarketDataSource,
  MarketSnapshot,
  Ticker24h,
} from "@/lib/market/types";

const BINANCE_BASES = [
  "https://data-api.binance.vision/api/v3",
  "https://api.binance.com/api/v3",
];
const TICKER_TTL_MS = 12_000;
const KLINE_TTL_MS = 45_000;
const FETCH_TIMEOUT_MS = 8_000;
const TICKER_CACHE_KEY = "tickers-24h";

interface BinanceTicker {
  symbol: string;
  lastPrice: string;
  priceChange: string;
  priceChangePercent: string;
  highPrice: string;
  lowPrice: string;
  volume: string;
  quoteVolume: string;
}

interface CoinGeckoMarket {
  id: string;
  current_price: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  high_24h: number;
  low_24h: number;
  total_volume: number;
  market_cap: number;
}

function tickerCacheKey(): string {
  return TICKER_CACHE_KEY;
}

function klineCacheKey(symbol: string, interval: string, limit: number): string {
  return `klines:${symbol}:${interval}:${limit}`;
}

async function fetchJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Request failed (${response.status}) for ${url}`);
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

function parseNumber(value: string | number | undefined): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function mapBinanceTicker(raw: BinanceTicker): Ticker24h {
  return {
    symbol: raw.symbol,
    lastPrice: parseNumber(raw.lastPrice),
    priceChange: parseNumber(raw.priceChange),
    priceChangePercent: parseNumber(raw.priceChangePercent),
    highPrice: parseNumber(raw.highPrice),
    lowPrice: parseNumber(raw.lowPrice),
    volume: parseNumber(raw.volume),
    quoteVolume: parseNumber(raw.quoteVolume),
  };
}

async function fetchBinanceTickers(): Promise<Ticker24h[]> {
  const symbols = encodeURIComponent(JSON.stringify(SUPPORTED_PAIRS.map((pair) => pair.symbol)));
  let lastError: unknown;
  for (const base of BINANCE_BASES) {
    try {
      const data = await fetchJson<BinanceTicker[]>(`${base}/ticker/24hr?symbols=${symbols}`);
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error("Empty Binance ticker payload");
      }
      return data.map(mapBinanceTicker);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Binance ticker request failed");
}

async function fetchCoinGeckoTickers(): Promise<Ticker24h[]> {
  const ids = SUPPORTED_PAIRS.map((pair) => pair.coingeckoId).join(",");
  const data = await fetchJson<CoinGeckoMarket[]>(
    `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${ids}&price_change_percentage=24h`,
  );
  const byId = new Map(data.map((item) => [item.id, item]));
  return SUPPORTED_PAIRS.map((pair) => {
    const market = byId.get(pair.coingeckoId);
    const lastPrice = market?.current_price ?? 0;
    return {
      symbol: pair.symbol,
      lastPrice,
      priceChange: market?.price_change_24h ?? 0,
      priceChangePercent: market?.price_change_percentage_24h ?? 0,
      highPrice: market?.high_24h ?? lastPrice,
      lowPrice: market?.low_24h ?? lastPrice,
      volume: lastPrice > 0 ? (market?.total_volume ?? 0) / lastPrice : 0,
      quoteVolume: market?.total_volume ?? 0,
      marketCap: market?.market_cap,
    };
  }).filter((ticker) => ticker.lastPrice > 0);
}

async function enrichMarketCaps(tickers: Ticker24h[]): Promise<Ticker24h[]> {
  try {
    const gecko = await fetchCoinGeckoTickers();
    const caps = new Map(gecko.map((ticker) => [ticker.symbol, ticker.marketCap]));
    return tickers.map((ticker) => ({
      ...ticker,
      marketCap: caps.get(ticker.symbol) ?? ticker.marketCap,
    }));
  } catch {
    return tickers;
  }
}

export async function fetchMarketTickers(force = false): Promise<MarketSnapshot> {
  const cacheKey = tickerCacheKey();
  if (!force) {
    const cached = getCache<MarketSnapshot>(cacheKey);
    if (cached) return cached;
  }

  try {
    const binanceTickers = await fetchBinanceTickers();
    const tickers = await enrichMarketCaps(binanceTickers);
    const snapshot: MarketSnapshot = {
      tickers,
      source: "binance",
      fetchedAt: Date.now(),
      stale: false,
    };
    setCache(cacheKey, snapshot, TICKER_TTL_MS);
    return snapshot;
  } catch {
    try {
      const tickers = await fetchCoinGeckoTickers();
      const snapshot: MarketSnapshot = {
        tickers,
        source: "coingecko",
        fetchedAt: Date.now(),
        stale: false,
      };
      setCache(cacheKey, snapshot, TICKER_TTL_MS);
      return snapshot;
    } catch (error) {
      const stale = getStaleCache<MarketSnapshot>(cacheKey);
      if (stale) {
        return {
          ...stale.value,
          source: "cache",
          stale: true,
        };
      }
      throw error instanceof Error ? error : new Error("Unable to load market data");
    }
  }
}

function mapBinanceKline(row: Array<string | number>): Candle {
  return {
    openTime: Number(row[0]),
    open: parseNumber(row[1]),
    high: parseNumber(row[2]),
    low: parseNumber(row[3]),
    close: parseNumber(row[4]),
    volume: parseNumber(row[5]),
    closeTime: Number(row[6]),
  };
}

async function fetchBinanceKlines(symbol: string, interval: string, limit: number): Promise<Candle[]> {
  let lastError: unknown;
  for (const base of BINANCE_BASES) {
    try {
      const data = await fetchJson<Array<Array<string | number>>>(
        `${base}/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`,
      );
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error("Empty Binance kline payload");
      }
      return data.map(mapBinanceKline);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Binance kline request failed");
}

async function fetchCoinGeckoKlines(symbol: string): Promise<Candle[]> {
  const pair = getPair(symbol);
  const data = await fetchJson<Array<[number, number, number, number, number]>>(
    `https://api.coingecko.com/api/v3/coins/${pair.coingeckoId}/ohlc?vs_currency=usd&days=14`,
  );
  return data.map((row, index) => ({
    openTime: row[0],
    open: row[1],
    high: row[2],
    low: row[3],
    close: row[4],
    volume: 0,
    closeTime: data[index + 1]?.[0] ?? row[0],
  }));
}

export async function fetchKlines(
  symbol: string,
  interval = "1h",
  limit = 200,
  force = false,
): Promise<KlineSnapshot> {
  const cacheKey = klineCacheKey(symbol, interval, limit);
  if (!force) {
    const cached = getCache<KlineSnapshot>(cacheKey);
    if (cached) return cached;
  }

  try {
    const candles = await fetchBinanceKlines(symbol, interval, limit);
    const snapshot: KlineSnapshot = {
      symbol,
      interval,
      candles,
      source: "binance",
      fetchedAt: Date.now(),
      stale: false,
    };
    setCache(cacheKey, snapshot, KLINE_TTL_MS);
    return snapshot;
  } catch {
    try {
      const candles = await fetchCoinGeckoKlines(symbol);
      const snapshot: KlineSnapshot = {
        symbol,
        interval: "4h",
        candles,
        source: "coingecko",
        fetchedAt: Date.now(),
        stale: false,
      };
      setCache(cacheKey, snapshot, KLINE_TTL_MS);
      return snapshot;
    } catch (error) {
      const stale = getStaleCache<KlineSnapshot>(cacheKey);
      if (stale) {
        return {
          ...stale.value,
          source: "cache",
          stale: true,
        };
      }
      throw error instanceof Error ? error : new Error("Unable to load candle data");
    }
  }
}

export function tickerMap(tickers: Ticker24h[]): Record<string, Ticker24h> {
  return Object.fromEntries(tickers.map((ticker) => [ticker.symbol, ticker]));
}

export function sourceLabel(source: MarketDataSource, stale: boolean): string {
  if (stale || source === "cache") return "Cached market data";
  if (source === "coingecko") return "Live · CoinGecko";
  return "Live · Binance";
}
