import type { IndicatorSnapshot } from "@/lib/indicators";

export type SignalSide = "Buy" | "Sell" | "Neutral";
export type InsightTone = "bullish" | "bearish" | "neutral";

export interface AnalysisInsight {
  type: InsightTone;
  confidence: number;
  title: string;
  timeframe: string;
  reasoning: string;
}

export interface SignalAnalysis {
  signal: SignalSide;
  score: number;
  confidence: number;
  summary: string;
  insights: AnalysisInsight[];
}

export interface SignalInput {
  symbol: string;
  indicators: IndicatorSnapshot;
  change24hPercent: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundConfidence(value: number): number {
  return Math.round(clamp(value, 35, 95));
}

function macdCrossover(indicators: IndicatorSnapshot): "bullish" | "bearish" | "none" {
  const { macd, macdSignal, prevMacd, prevMacdSignal } = indicators;
  if (
    macd === null ||
    macdSignal === null ||
    prevMacd === null ||
    prevMacdSignal === null
  ) {
    return "none";
  }
  if (prevMacd <= prevMacdSignal && macd > macdSignal) return "bullish";
  if (prevMacd >= prevMacdSignal && macd < macdSignal) return "bearish";
  return "none";
}

export function analyzeMarket(input: SignalInput): SignalAnalysis {
  const { indicators, change24hPercent, symbol } = input;
  const base = symbol.replace("USDT", "");
  let score = 0;
  const notes: string[] = [];

  if (indicators.rsi !== null) {
    if (indicators.rsi <= 30) {
      score += 28;
      notes.push(`RSI is oversold at ${indicators.rsi.toFixed(1)}`);
    } else if (indicators.rsi < 40) {
      score += 12;
      notes.push(`RSI is recovering from weak territory at ${indicators.rsi.toFixed(1)}`);
    } else if (indicators.rsi >= 70) {
      score -= 28;
      notes.push(`RSI is overbought at ${indicators.rsi.toFixed(1)}`);
    } else if (indicators.rsi > 60) {
      score -= 12;
      notes.push(`RSI is elevated at ${indicators.rsi.toFixed(1)}`);
    } else {
      notes.push(`RSI is neutral at ${indicators.rsi.toFixed(1)}`);
    }
  }

  const crossover = macdCrossover(indicators);
  if (crossover === "bullish") {
    score += 24;
    notes.push("MACD just crossed above its signal line");
  } else if (crossover === "bearish") {
    score -= 24;
    notes.push("MACD just crossed below its signal line");
  } else if (indicators.macd !== null && indicators.macdSignal !== null) {
    if (indicators.macd > indicators.macdSignal) {
      score += 14;
      notes.push("MACD remains above the signal line");
    } else if (indicators.macd < indicators.macdSignal) {
      score -= 14;
      notes.push("MACD remains below the signal line");
    }
  }

  if (indicators.lastClose !== null && indicators.sma20 !== null) {
    if (indicators.lastClose > indicators.sma20) {
      score += 10;
      notes.push("Price is trading above the 20-period SMA");
    } else {
      score -= 10;
      notes.push("Price is trading below the 20-period SMA");
    }
  }

  if (indicators.sma20 !== null && indicators.sma50 !== null) {
    if (indicators.sma20 > indicators.sma50) {
      score += 14;
      notes.push("SMA 20 is above SMA 50, confirming an uptrend");
    } else {
      score -= 14;
      notes.push("SMA 20 is below SMA 50, confirming a downtrend");
    }
  }

  if (indicators.ema12 !== null && indicators.ema26 !== null) {
    if (indicators.ema12 > indicators.ema26) {
      score += 10;
      notes.push("EMA 12 is above EMA 26");
    } else {
      score -= 10;
      notes.push("EMA 12 is below EMA 26");
    }
  }

  if (change24hPercent >= 2) {
    score += 10;
    notes.push(`24h momentum is positive at ${change24hPercent.toFixed(2)}%`);
  } else if (change24hPercent <= -2) {
    score -= 10;
    notes.push(`24h momentum is negative at ${change24hPercent.toFixed(2)}%`);
  } else {
    notes.push(`24h momentum is muted at ${change24hPercent.toFixed(2)}%`);
  }

  let volatilityNote = "Bollinger Bands are unavailable until more candles load";
  if (
    indicators.lastClose !== null &&
    indicators.bollingerUpper !== null &&
    indicators.bollingerLower !== null &&
    indicators.bollingerMiddle !== null &&
    indicators.bollingerMiddle !== 0
  ) {
    const bandwidth =
      ((indicators.bollingerUpper - indicators.bollingerLower) / indicators.bollingerMiddle) * 100;
    if (indicators.lastClose <= indicators.bollingerLower) {
      score += 10;
      volatilityNote = `Price is pressing the lower Bollinger Band; bandwidth is ${bandwidth.toFixed(2)}%`;
    } else if (indicators.lastClose >= indicators.bollingerUpper) {
      score -= 10;
      volatilityNote = `Price is pressing the upper Bollinger Band; bandwidth is ${bandwidth.toFixed(2)}%`;
    } else {
      volatilityNote = `Price is inside the Bollinger Bands; bandwidth is ${bandwidth.toFixed(2)}%`;
    }
    notes.push(volatilityNote);
  }

  const signal: SignalSide = score >= 25 ? "Buy" : score <= -25 ? "Sell" : "Neutral";
  const confidence = roundConfidence(52 + Math.abs(score) * 0.7);
  const tone: InsightTone = signal === "Buy" ? "bullish" : signal === "Sell" ? "bearish" : "neutral";

  const rsiInsight = buildRsiInsight(indicators.rsi);
  const macdInsight = buildMacdInsight(indicators, crossover);
  const trendInsight = buildTrendInsight(indicators);
  const momentumInsight = buildMomentumInsight(change24hPercent, base);

  const summary =
    signal === "Buy"
      ? `${base} technicals lean bullish. Combined RSI, MACD, trend, and 24h momentum support a Buy bias.`
      : signal === "Sell"
        ? `${base} technicals lean bearish. Combined RSI, MACD, trend, and 24h momentum support a Sell bias.`
        : `${base} technicals are mixed. RSI, MACD, trend, and 24h momentum do not agree on a directional trade.`;

  return {
    signal,
    score,
    confidence,
    summary,
    insights: [
      {
        type: tone,
        confidence,
        title: `${signal} signal for ${base}`,
        timeframe: "Composite technical score",
        reasoning: notes.slice(0, 4).join(". ") + ".",
      },
      rsiInsight,
      macdInsight,
      trendInsight,
      momentumInsight,
      {
        type: "neutral",
        confidence: 60,
        title: "Volatility check",
        timeframe: "Bollinger Bands (20, 2)",
        reasoning: volatilityNote + ".",
      },
    ],
  };
}

function buildRsiInsight(rsi: number | null): AnalysisInsight {
  if (rsi === null) {
    return {
      type: "neutral",
      confidence: 40,
      title: "RSI unavailable",
      timeframe: "RSI (14)",
      reasoning: "Not enough candle history to compute RSI yet.",
    };
  }
  if (rsi <= 30) {
    return {
      type: "bullish",
      confidence: roundConfidence(70 + (30 - rsi)),
      title: "RSI oversold",
      timeframe: "RSI (14)",
      reasoning: `RSI is ${rsi.toFixed(1)}, below 30. Mean-reversion buyers often appear in this zone.`,
    };
  }
  if (rsi >= 70) {
    return {
      type: "bearish",
      confidence: roundConfidence(70 + (rsi - 70)),
      title: "RSI overbought",
      timeframe: "RSI (14)",
      reasoning: `RSI is ${rsi.toFixed(1)}, above 70. Upside momentum is stretched and pullbacks become more likely.`,
    };
  }
  return {
    type: "neutral",
    confidence: 58,
    title: "RSI neutral",
    timeframe: "RSI (14)",
    reasoning: `RSI is ${rsi.toFixed(1)}, inside the 30–70 range, so momentum is neither exhausted nor washed out.`,
  };
}

function buildMacdInsight(
  indicators: IndicatorSnapshot,
  crossover: "bullish" | "bearish" | "none",
): AnalysisInsight {
  if (indicators.macd === null || indicators.macdSignal === null) {
    return {
      type: "neutral",
      confidence: 40,
      title: "MACD unavailable",
      timeframe: "MACD (12, 26, 9)",
      reasoning: "Not enough candle history to compute MACD yet.",
    };
  }
  if (crossover === "bullish") {
    return {
      type: "bullish",
      confidence: 82,
      title: "Bullish MACD crossover",
      timeframe: "MACD (12, 26, 9)",
      reasoning: `MACD (${indicators.macd.toFixed(4)}) crossed above the signal line (${indicators.macdSignal.toFixed(4)}).`,
    };
  }
  if (crossover === "bearish") {
    return {
      type: "bearish",
      confidence: 82,
      title: "Bearish MACD crossover",
      timeframe: "MACD (12, 26, 9)",
      reasoning: `MACD (${indicators.macd.toFixed(4)}) crossed below the signal line (${indicators.macdSignal.toFixed(4)}).`,
    };
  }
  const bullish = indicators.macd > indicators.macdSignal;
  return {
    type: bullish ? "bullish" : "bearish",
    confidence: 68,
    title: bullish ? "MACD bullish alignment" : "MACD bearish alignment",
    timeframe: "MACD (12, 26, 9)",
    reasoning: `MACD is ${indicators.macd.toFixed(4)} versus signal ${indicators.macdSignal.toFixed(4)}, histogram ${
      indicators.macdHistogram?.toFixed(4) ?? "n/a"
    }.`,
  };
}

function buildTrendInsight(indicators: IndicatorSnapshot): AnalysisInsight {
  if (indicators.sma20 === null || indicators.sma50 === null || indicators.lastClose === null) {
    return {
      type: "neutral",
      confidence: 40,
      title: "Trend unavailable",
      timeframe: "SMA 20/50 and EMA 12/26",
      reasoning: "Not enough candle history to classify the trend yet.",
    };
  }
  const uptrend = indicators.sma20 > indicators.sma50 && indicators.lastClose > indicators.sma20;
  const downtrend = indicators.sma20 < indicators.sma50 && indicators.lastClose < indicators.sma20;
  if (uptrend) {
    return {
      type: "bullish",
      confidence: 74,
      title: "Uptrend intact",
      timeframe: "SMA 20/50 and EMA 12/26",
      reasoning: `Close ${indicators.lastClose.toFixed(4)} is above SMA20 ${indicators.sma20.toFixed(4)}, and SMA20 is above SMA50 ${indicators.sma50.toFixed(4)}.`,
    };
  }
  if (downtrend) {
    return {
      type: "bearish",
      confidence: 74,
      title: "Downtrend intact",
      timeframe: "SMA 20/50 and EMA 12/26",
      reasoning: `Close ${indicators.lastClose.toFixed(4)} is below SMA20 ${indicators.sma20.toFixed(4)}, and SMA20 is below SMA50 ${indicators.sma50.toFixed(4)}.`,
    };
  }
  return {
    type: "neutral",
    confidence: 60,
    title: "Trend mixed",
    timeframe: "SMA 20/50 and EMA 12/26",
    reasoning: `SMA20 is ${indicators.sma20.toFixed(4)} and SMA50 is ${indicators.sma50.toFixed(4)}. Price and averages are not fully aligned.`,
  };
}

function buildMomentumInsight(change24hPercent: number, base: string): AnalysisInsight {
  if (change24hPercent >= 2) {
    return {
      type: "bullish",
      confidence: roundConfidence(60 + Math.min(20, change24hPercent)),
      title: `${base} 24h momentum positive`,
      timeframe: "24h ticker",
      reasoning: `${base} is up ${change24hPercent.toFixed(2)}% over the last 24 hours.`,
    };
  }
  if (change24hPercent <= -2) {
    return {
      type: "bearish",
      confidence: roundConfidence(60 + Math.min(20, Math.abs(change24hPercent))),
      title: `${base} 24h momentum negative`,
      timeframe: "24h ticker",
      reasoning: `${base} is down ${Math.abs(change24hPercent).toFixed(2)}% over the last 24 hours.`,
    };
  }
  return {
    type: "neutral",
    confidence: 55,
    title: `${base} 24h momentum flat`,
    timeframe: "24h ticker",
    reasoning: `${base} moved ${change24hPercent.toFixed(2)}% over the last 24 hours, which is not a strong directional impulse.`,
  };
}
