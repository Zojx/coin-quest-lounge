import { createContext } from "react";
import type { Candle, MarketDataSource, Ticker24h } from "@/lib/market/types";
import type { IndicatorSnapshot, computeIndicatorSeries } from "@/lib/indicators";
import type { SignalAnalysis } from "@/lib/signals";
import type {
  OrderSide,
  OrderType,
  PaperWallet,
  PlaceOrderInput,
  PortfolioSummary,
  PositionView,
} from "@/lib/paperTrading";

export interface TradingContextValue {
  selectedSymbol: string;
  setSelectedSymbol: (symbol: string) => void;
  tickers: Ticker24h[];
  tickerBySymbol: Record<string, Ticker24h>;
  selectedTicker: Ticker24h | undefined;
  candles: Candle[];
  indicators: IndicatorSnapshot;
  indicatorSeries: ReturnType<typeof computeIndicatorSeries> | null;
  analysis: SignalAnalysis | null;
  wallet: PaperWallet;
  summary: PortfolioSummary;
  positions: PositionView[];
  marketSource: MarketDataSource | null;
  marketStale: boolean;
  marketError: string | null;
  klineError: string | null;
  isMarketLoading: boolean;
  isKlineLoading: boolean;
  lastUpdated: number | null;
  placeTrade: (input: Omit<PlaceOrderInput, "marketPrice">) => boolean;
  cancelOpenOrder: (orderId: string) => void;
  resetPortfolio: () => void;
}

export const TradingContext = createContext<TradingContextValue | null>(null);

export type { OrderSide, OrderType };
