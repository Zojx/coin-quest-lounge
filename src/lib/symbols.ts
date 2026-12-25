export interface TradingPair {
  symbol: string;
  base: string;
  quote: string;
  name: string;
  coingeckoId: string;
}

export const SUPPORTED_PAIRS: TradingPair[] = [
  { symbol: "BTCUSDT", base: "BTC", quote: "USDT", name: "Bitcoin", coingeckoId: "bitcoin" },
  { symbol: "ETHUSDT", base: "ETH", quote: "USDT", name: "Ethereum", coingeckoId: "ethereum" },
  { symbol: "SOLUSDT", base: "SOL", quote: "USDT", name: "Solana", coingeckoId: "solana" },
  { symbol: "BNBUSDT", base: "BNB", quote: "USDT", name: "BNB", coingeckoId: "binancecoin" },
  { symbol: "XRPUSDT", base: "XRP", quote: "USDT", name: "XRP", coingeckoId: "ripple" },
  { symbol: "ADAUSDT", base: "ADA", quote: "USDT", name: "Cardano", coingeckoId: "cardano" },
  { symbol: "DOGEUSDT", base: "DOGE", quote: "USDT", name: "Dogecoin", coingeckoId: "dogecoin" },
  { symbol: "AVAXUSDT", base: "AVAX", quote: "USDT", name: "Avalanche", coingeckoId: "avalanche-2" },
];

export const DEFAULT_SYMBOL = "BTCUSDT";

export const PAIR_BY_SYMBOL: Record<string, TradingPair> = Object.fromEntries(
  SUPPORTED_PAIRS.map((pair) => [pair.symbol, pair]),
);

export function getPair(symbol: string): TradingPair {
  return PAIR_BY_SYMBOL[symbol] ?? SUPPORTED_PAIRS[0];
}

export function isSupportedSymbol(symbol: string): boolean {
  return symbol in PAIR_BY_SYMBOL;
}
