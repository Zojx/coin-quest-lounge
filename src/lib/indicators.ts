export type Series = Array<number | null>;

export interface MacdResult {
  macd: Series;
  signal: Series;
  histogram: Series;
}

export interface BollingerResult {
  middle: Series;
  upper: Series;
  lower: Series;
}

export interface IndicatorSnapshot {
  rsi: number | null;
  macd: number | null;
  macdSignal: number | null;
  macdHistogram: number | null;
  prevMacd: number | null;
  prevMacdSignal: number | null;
  sma20: number | null;
  sma50: number | null;
  ema12: number | null;
  ema26: number | null;
  bollingerUpper: number | null;
  bollingerMiddle: number | null;
  bollingerLower: number | null;
  lastClose: number | null;
}

function isFiniteNumber(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function sma(values: number[], period: number): Series {
  if (period <= 0) throw new Error("SMA period must be positive");
  const result: Series = Array(values.length).fill(null);
  if (values.length < period) return result;

  let windowSum = 0;
  for (let i = 0; i < values.length; i++) {
    windowSum += values[i];
    if (i >= period) windowSum -= values[i - period];
    if (i >= period - 1) result[i] = windowSum / period;
  }
  return result;
}

export function ema(values: number[], period: number): Series {
  if (period <= 0) throw new Error("EMA period must be positive");
  const result: Series = Array(values.length).fill(null);
  if (values.length < period) return result;

  const multiplier = 2 / (period + 1);
  let sum = 0;
  for (let i = 0; i < period; i++) sum += values[i];
  let prev = sum / period;
  result[period - 1] = prev;

  for (let i = period; i < values.length; i++) {
    prev = values[i] * multiplier + prev * (1 - multiplier);
    result[i] = prev;
  }
  return result;
}

export function rsi(values: number[], period = 14): Series {
  if (period <= 0) throw new Error("RSI period must be positive");
  const result: Series = Array(values.length).fill(null);
  if (values.length <= period) return result;

  let gainSum = 0;
  let lossSum = 0;
  for (let i = 1; i <= period; i++) {
    const change = values[i] - values[i - 1];
    if (change >= 0) gainSum += change;
    else lossSum -= change;
  }

  let avgGain = gainSum / period;
  let avgLoss = lossSum / period;
  result[period] = toRsi(avgGain, avgLoss);

  for (let i = period + 1; i < values.length; i++) {
    const change = values[i] - values[i - 1];
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? -change : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    result[i] = toRsi(avgGain, avgLoss);
  }

  return result;
}

function toRsi(avgGain: number, avgLoss: number): number {
  if (avgLoss === 0) return avgGain === 0 ? 50 : 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

export function macd(values: number[], fast = 12, slow = 26, signalPeriod = 9): MacdResult {
  const fastEma = ema(values, fast);
  const slowEma = ema(values, slow);
  const macdLine: Series = values.map((_, i) => {
    const fastValue = fastEma[i];
    const slowValue = slowEma[i];
    if (!isFiniteNumber(fastValue) || !isFiniteNumber(slowValue)) return null;
    return fastValue - slowValue;
  });

  const macdValues: number[] = [];
  const macdIndex: number[] = [];
  macdLine.forEach((value, index) => {
    if (isFiniteNumber(value)) {
      macdValues.push(value);
      macdIndex.push(index);
    }
  });

  const signalCompact = ema(macdValues, signalPeriod);
  const signal: Series = Array(values.length).fill(null);
  signalCompact.forEach((value, compactIndex) => {
    if (isFiniteNumber(value)) signal[macdIndex[compactIndex]] = value;
  });

  const histogram: Series = values.map((_, i) => {
    const macdValue = macdLine[i];
    const signalValue = signal[i];
    if (!isFiniteNumber(macdValue) || !isFiniteNumber(signalValue)) return null;
    return macdValue - signalValue;
  });

  return { macd: macdLine, signal, histogram };
}

export function bollingerBands(values: number[], period = 20, stdDevMultiplier = 2): BollingerResult {
  const middle = sma(values, period);
  const upper: Series = Array(values.length).fill(null);
  const lower: Series = Array(values.length).fill(null);

  for (let i = period - 1; i < values.length; i++) {
    const mean = middle[i];
    if (!isFiniteNumber(mean)) continue;
    let varianceSum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      const delta = values[j] - mean;
      varianceSum += delta * delta;
    }
    const stdDev = Math.sqrt(varianceSum / period);
    upper[i] = mean + stdDevMultiplier * stdDev;
    lower[i] = mean - stdDevMultiplier * stdDev;
  }

  return { middle, upper, lower };
}

export function lastDefined(series: Series): number | null {
  for (let i = series.length - 1; i >= 0; i--) {
    if (isFiniteNumber(series[i])) return series[i];
  }
  return null;
}

export function previousDefined(series: Series): number | null {
  let seen = 0;
  for (let i = series.length - 1; i >= 0; i--) {
    if (isFiniteNumber(series[i])) {
      seen += 1;
      if (seen === 2) return series[i];
    }
  }
  return null;
}

export function computeIndicatorSeries(closes: number[]) {
  const sma20 = sma(closes, 20);
  const sma50 = sma(closes, 50);
  const ema12 = ema(closes, 12);
  const ema26 = ema(closes, 26);
  const rsi14 = rsi(closes, 14);
  const macdResult = macd(closes, 12, 26, 9);
  const bands = bollingerBands(closes, 20, 2);
  return { sma20, sma50, ema12, ema26, rsi14, macd: macdResult, bands };
}

export function computeIndicatorSnapshot(closes: number[]): IndicatorSnapshot {
  const series = computeIndicatorSeries(closes);
  return {
    rsi: lastDefined(series.rsi14),
    macd: lastDefined(series.macd.macd),
    macdSignal: lastDefined(series.macd.signal),
    macdHistogram: lastDefined(series.macd.histogram),
    prevMacd: previousDefined(series.macd.macd),
    prevMacdSignal: previousDefined(series.macd.signal),
    sma20: lastDefined(series.sma20),
    sma50: lastDefined(series.sma50),
    ema12: lastDefined(series.ema12),
    ema26: lastDefined(series.ema26),
    bollingerUpper: lastDefined(series.bands.upper),
    bollingerMiddle: lastDefined(series.bands.middle),
    bollingerLower: lastDefined(series.bands.lower),
    lastClose: closes.length > 0 ? closes[closes.length - 1] : null,
  };
}
