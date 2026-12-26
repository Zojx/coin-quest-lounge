import { describe, expect, it } from "vitest";
import {
  bollingerBands,
  computeIndicatorSnapshot,
  ema,
  lastDefined,
  macd,
  rsi,
  sma,
} from "@/lib/indicators";

describe("sma", () => {
  it("computes a simple moving average", () => {
    expect(sma([1, 2, 3, 4, 5], 3)).toEqual([null, null, 2, 3, 4]);
  });

  it("returns nulls when there is not enough data", () => {
    expect(sma([1, 2], 3)).toEqual([null, null]);
  });
});

describe("ema", () => {
  it("seeds with SMA then applies the EMA multiplier", () => {
    const values = [1, 2, 3, 4, 5, 6];
    const result = ema(values, 3);
    expect(result[0]).toBeNull();
    expect(result[1]).toBeNull();
    expect(result[2]).toBeCloseTo(2, 10);
    expect(result[3]).toBeCloseTo(3, 10);
    expect(result[4]).toBeCloseTo(4, 10);
    expect(result[5]).toBeCloseTo(5, 10);
  });
});

describe("rsi", () => {
  it("returns 100 when every change is a gain", () => {
    const values = Array.from({ length: 20 }, (_, i) => i + 1);
    const result = rsi(values, 14);
    expect(lastDefined(result)).toBe(100);
  });

  it("returns 0 when every change is a loss", () => {
    const values = Array.from({ length: 20 }, (_, i) => 20 - i);
    const result = rsi(values, 14);
    expect(lastDefined(result)).toBe(0);
  });

  it("returns 50 when price does not change", () => {
    const values = Array(20).fill(10);
    const result = rsi(values, 14);
    expect(lastDefined(result)).toBe(50);
  });
});

describe("macd", () => {
  it("produces MACD, signal, and histogram series of equal length", () => {
    const values = Array.from({ length: 60 }, (_, i) => 100 + i);
    const result = macd(values);
    expect(result.macd).toHaveLength(60);
    expect(result.signal).toHaveLength(60);
    expect(result.histogram).toHaveLength(60);
    expect(lastDefined(result.macd)).not.toBeNull();
    expect(lastDefined(result.signal)).not.toBeNull();
    const macdValue = lastDefined(result.macd)!;
    const signalValue = lastDefined(result.signal)!;
    expect(lastDefined(result.histogram)).toBeCloseTo(macdValue - signalValue, 10);
  });
});

describe("bollingerBands", () => {
  it("centers bands on the SMA and expands with volatility", () => {
    const values = [10, 12, 11, 13, 12, 14, 13, 15, 14, 16, 15, 17, 16, 18, 17, 19, 18, 20, 19, 21];
    const bands = bollingerBands(values, 20, 2);
    const middle = lastDefined(bands.middle)!;
    const upper = lastDefined(bands.upper)!;
    const lower = lastDefined(bands.lower)!;
    expect(middle).toBeCloseTo(sma(values, 20)[19]!, 10);
    expect(upper).toBeGreaterThan(middle);
    expect(lower).toBeLessThan(middle);
    expect(upper - middle).toBeCloseTo(middle - lower, 10);
  });
});

describe("computeIndicatorSnapshot", () => {
  it("returns live indicator values from a close series", () => {
    const closes = Array.from({ length: 80 }, (_, i) => 100 + Math.sin(i / 3) * 4 + i * 0.2);
    const snapshot = computeIndicatorSnapshot(closes);
    expect(snapshot.rsi).not.toBeNull();
    expect(snapshot.macd).not.toBeNull();
    expect(snapshot.sma20).not.toBeNull();
    expect(snapshot.sma50).not.toBeNull();
    expect(snapshot.ema12).not.toBeNull();
    expect(snapshot.ema26).not.toBeNull();
    expect(snapshot.bollingerUpper).not.toBeNull();
    expect(snapshot.lastClose).toBe(closes[closes.length - 1]);
  });
});
