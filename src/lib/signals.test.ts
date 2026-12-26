import { describe, expect, it } from "vitest";
import { analyzeMarket } from "@/lib/signals";
import type { IndicatorSnapshot } from "@/lib/indicators";

const bullish: IndicatorSnapshot = {
  rsi: 28,
  macd: 1.2,
  macdSignal: 0.8,
  macdHistogram: 0.4,
  prevMacd: 0.7,
  prevMacdSignal: 0.9,
  sma20: 110,
  sma50: 100,
  ema12: 111,
  ema26: 104,
  bollingerUpper: 120,
  bollingerMiddle: 110,
  bollingerLower: 100,
  lastClose: 99,
};

const bearish: IndicatorSnapshot = {
  rsi: 78,
  macd: -1.4,
  macdSignal: -0.6,
  macdHistogram: -0.8,
  prevMacd: -0.5,
  prevMacdSignal: -0.7,
  sma20: 90,
  sma50: 100,
  ema12: 89,
  ema26: 96,
  bollingerUpper: 100,
  bollingerMiddle: 92,
  bollingerLower: 84,
  lastClose: 101,
};

describe("analyzeMarket", () => {
  it("returns a Buy signal for oversold, bullish-crossover conditions", () => {
    const analysis = analyzeMarket({
      symbol: "BTCUSDT",
      indicators: bullish,
      change24hPercent: 3.4,
    });
    expect(analysis.signal).toBe("Buy");
    expect(analysis.confidence).toBeGreaterThan(60);
    expect(analysis.insights.length).toBeGreaterThan(3);
    expect(analysis.summary).toContain("Buy");
  });

  it("returns a Sell signal for overbought, bearish-crossover conditions", () => {
    const analysis = analyzeMarket({
      symbol: "ETHUSDT",
      indicators: bearish,
      change24hPercent: -4.1,
    });
    expect(analysis.signal).toBe("Sell");
    expect(analysis.summary).toContain("Sell");
  });

  it("is deterministic for the same inputs", () => {
    const first = analyzeMarket({
      symbol: "SOLUSDT",
      indicators: bullish,
      change24hPercent: 1.1,
    });
    const second = analyzeMarket({
      symbol: "SOLUSDT",
      indicators: bullish,
      change24hPercent: 1.1,
    });
    expect(second).toEqual(first);
  });
});
