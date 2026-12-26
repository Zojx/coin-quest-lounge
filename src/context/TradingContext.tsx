import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { DEFAULT_SYMBOL, getPair, isSupportedSymbol } from "@/lib/symbols";
import { fetchKlines, fetchMarketTickers, tickerMap } from "@/lib/market/client";
import {
  computeIndicatorSeries,
  computeIndicatorSnapshot,
  type IndicatorSnapshot,
} from "@/lib/indicators";
import { analyzeMarket } from "@/lib/signals";
import {
  cancelOrder,
  loadWallet,
  markToMarket,
  placeOrder,
  processOpenOrders,
  resetWallet,
  saveWallet,
  type PaperWallet,
  type PlaceOrderInput,
} from "@/lib/paperTrading";
import { TradingContext, type TradingContextValue } from "@/context/trading-context";

const EMPTY_INDICATORS: IndicatorSnapshot = {
  rsi: null,
  macd: null,
  macdSignal: null,
  macdHistogram: null,
  prevMacd: null,
  prevMacdSignal: null,
  sma20: null,
  sma50: null,
  ema12: null,
  ema26: null,
  bollingerUpper: null,
  bollingerMiddle: null,
  bollingerLower: null,
  lastClose: null,
};

export function TradingProvider({ children }: { children: ReactNode }) {
  const [selectedSymbol, setSelectedSymbolState] = useState(DEFAULT_SYMBOL);
  const [wallet, setWallet] = useState<PaperWallet>(() => loadWallet());

  const marketQuery = useQuery({
    queryKey: ["market-tickers"],
    queryFn: () => fetchMarketTickers(),
    refetchInterval: 15_000,
    staleTime: 10_000,
    retry: 1,
  });

  const klineQuery = useQuery({
    queryKey: ["klines", selectedSymbol],
    queryFn: () => fetchKlines(selectedSymbol, "1h", 200),
    refetchInterval: 60_000,
    staleTime: 30_000,
    retry: 1,
  });

  const tickers = useMemo(() => marketQuery.data?.tickers ?? [], [marketQuery.data?.tickers]);
  const tickerBySymbol = useMemo(() => tickerMap(tickers), [tickers]);
  const selectedTicker = tickerBySymbol[selectedSymbol];
  const candles = useMemo(() => klineQuery.data?.candles ?? [], [klineQuery.data?.candles]);
  const closes = useMemo(() => candles.map((candle) => candle.close), [candles]);

  const indicatorSeries = useMemo(
    () => (closes.length > 0 ? computeIndicatorSeries(closes) : null),
    [closes],
  );
  const indicators = useMemo(
    () => (closes.length > 0 ? computeIndicatorSnapshot(closes) : EMPTY_INDICATORS),
    [closes],
  );

  const analysis = useMemo(() => {
    if (!selectedTicker || closes.length === 0) return null;
    return analyzeMarket({
      symbol: selectedSymbol,
      indicators,
      change24hPercent: selectedTicker.priceChangePercent,
    });
  }, [selectedTicker, selectedSymbol, indicators, closes.length]);

  const prices = useMemo(() => {
    const next: Record<string, number> = {};
    for (const ticker of tickers) next[ticker.symbol] = ticker.lastPrice;
    return next;
  }, [tickers]);

  useEffect(() => {
    saveWallet(wallet);
  }, [wallet]);

  useEffect(() => {
    if (tickers.length === 0) return;
    setWallet((current) => {
      const processed = processOpenOrders(current, prices);
      const marked = markToMarket(processed, prices);
      const changed =
        processed.openOrders.length !== current.openOrders.length ||
        marked.wallet.dayStartDate !== current.dayStartDate;
      return changed ? marked.wallet : current;
    });
  }, [prices, tickers.length]);

  const marked = useMemo(() => markToMarket(wallet, prices), [wallet, prices]);

  const setSelectedSymbol = useCallback((symbol: string) => {
    if (isSupportedSymbol(symbol)) setSelectedSymbolState(symbol);
  }, []);

  const placeTrade = useCallback(
    (input: Omit<PlaceOrderInput, "marketPrice">) => {
      const marketPrice = prices[input.symbol];
      if (!marketPrice) {
        toast.error("Live market price is unavailable.");
        return false;
      }
      const result = placeOrder(wallet, { ...input, marketPrice });
      if (!result.ok) {
        toast.error(result.error ?? "Order rejected");
        return false;
      }
      setWallet(result.wallet);
      const pair = getPair(input.symbol);
      if (result.trade?.status === "completed") {
        toast.success(
          `${input.side === "buy" ? "Bought" : "Sold"} ${result.trade.quantity} ${pair.base} at ${result.trade.price.toFixed(2)} USDT`,
        );
      } else {
        toast.success(
          `${input.orderType === "limit" ? "Limit" : "Market"} ${input.side} order placed for ${pair.base}`,
        );
      }
      return true;
    },
    [prices, wallet],
  );

  const cancelOpenOrder = useCallback(
    (orderId: string) => {
      const result = cancelOrder(wallet, orderId);
      if (!result.ok) {
        toast.error(result.error ?? "Unable to cancel order");
        return;
      }
      setWallet(result.wallet);
      toast.success("Limit order cancelled");
    },
    [wallet],
  );

  const resetPortfolio = useCallback(() => {
    const next = resetWallet();
    setWallet(next);
    toast.success("Paper portfolio reset to 10,000 USDT");
  }, []);

  const value: TradingContextValue = {
    selectedSymbol,
    setSelectedSymbol,
    tickers,
    tickerBySymbol,
    selectedTicker,
    candles,
    indicators,
    indicatorSeries,
    analysis,
    wallet: marked.wallet,
    summary: marked.summary,
    positions: marked.positions,
    marketSource: marketQuery.data?.source ?? null,
    marketStale: Boolean(marketQuery.data?.stale),
    marketError: marketQuery.error instanceof Error ? marketQuery.error.message : null,
    klineError: klineQuery.error instanceof Error ? klineQuery.error.message : null,
    isMarketLoading: marketQuery.isLoading,
    isKlineLoading: klineQuery.isLoading,
    lastUpdated: marketQuery.data?.fetchedAt ?? null,
    placeTrade,
    cancelOpenOrder,
    resetPortfolio,
  };

  return <TradingContext.Provider value={value}>{children}</TradingContext.Provider>;
}
