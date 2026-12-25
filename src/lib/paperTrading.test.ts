import { describe, expect, it } from "vitest";
import {
  FEE_RATE,
  STARTING_USDT,
  cancelOrder,
  createInitialWallet,
  deserializeWallet,
  markToMarket,
  maxBuyQuantity,
  placeOrder,
  processOpenOrders,
  resetWallet,
  serializeWallet,
} from "@/lib/paperTrading";

describe("paper trading engine", () => {
  it("starts with 10,000 USDT and no positions", () => {
    const wallet = createInitialWallet(1_700_000_000_000);
    expect(wallet.usdt).toBe(STARTING_USDT);
    expect(wallet.holdings).toEqual({});
    expect(wallet.openOrders).toEqual([]);
  });

  it("executes a market buy and updates cash, holdings, and average cost", () => {
    const wallet = createInitialWallet();
    const result = placeOrder(wallet, {
      side: "buy",
      orderType: "market",
      symbol: "BTCUSDT",
      quantity: 0.1,
      marketPrice: 50_000,
    });

    expect(result.ok).toBe(true);
    const cost = 0.1 * 50_000;
    const fee = cost * FEE_RATE;
    expect(result.wallet.usdt).toBeCloseTo(STARTING_USDT - cost - fee, 8);
    expect(result.wallet.holdings.BTCUSDT).toBeCloseTo(0.1, 8);
    expect(result.wallet.avgCost.BTCUSDT).toBe(50_000);
    expect(result.trade?.status).toBe("completed");
  });

  it("rejects a market buy that exceeds available USDT", () => {
    const wallet = createInitialWallet();
    const result = placeOrder(wallet, {
      side: "buy",
      orderType: "market",
      symbol: "BTCUSDT",
      quantity: 1,
      marketPrice: 50_000,
    });
    expect(result.ok).toBe(false);
    expect(result.wallet.usdt).toBe(STARTING_USDT);
  });

  it("executes a market sell and returns USDT after fees", () => {
    const bought = placeOrder(createInitialWallet(), {
      side: "buy",
      orderType: "market",
      symbol: "ETHUSDT",
      quantity: 1,
      marketPrice: 2_000,
    }).wallet;

    const sold = placeOrder(bought, {
      side: "sell",
      orderType: "market",
      symbol: "ETHUSDT",
      quantity: 1,
      marketPrice: 2_200,
    });

    expect(sold.ok).toBe(true);
    expect(sold.wallet.holdings.ETHUSDT).toBeUndefined();
    const buyCost = 2_000 * (1 + FEE_RATE);
    const sellProceeds = 2_200 * (1 - FEE_RATE);
    expect(sold.wallet.usdt).toBeCloseTo(STARTING_USDT - buyCost + sellProceeds, 6);
  });

  it("reserves funds for a resting limit buy and fills when price trades through", () => {
    const placed = placeOrder(createInitialWallet(), {
      side: "buy",
      orderType: "limit",
      symbol: "BTCUSDT",
      quantity: 0.05,
      limitPrice: 49_000,
      marketPrice: 50_000,
    });

    expect(placed.ok).toBe(true);
    expect(placed.wallet.openOrders).toHaveLength(1);
    expect(placed.wallet.reservedUsdt).toBeGreaterThan(0);
    expect(placed.wallet.holdings.BTCUSDT).toBeUndefined();

    const filled = processOpenOrders(placed.wallet, { BTCUSDT: 48_900 });
    expect(filled.openOrders).toHaveLength(0);
    expect(filled.holdings.BTCUSDT).toBeCloseTo(0.05, 8);
    expect(filled.reservedUsdt).toBeCloseTo(0, 8);
    expect(filled.avgCost.BTCUSDT).toBe(48_900);
  });

  it("cancels a limit sell and restores reserved coins", () => {
    const bought = placeOrder(createInitialWallet(), {
      side: "buy",
      orderType: "market",
      symbol: "SOLUSDT",
      quantity: 10,
      marketPrice: 100,
    }).wallet;

    const placed = placeOrder(bought, {
      side: "sell",
      orderType: "limit",
      symbol: "SOLUSDT",
      quantity: 4,
      limitPrice: 120,
      marketPrice: 100,
    });

    expect(placed.wallet.holdings.SOLUSDT).toBeCloseTo(6, 8);
    expect(placed.wallet.reservedHoldings.SOLUSDT).toBeCloseTo(4, 8);

    const cancelled = cancelOrder(placed.wallet, placed.order!.id);
    expect(cancelled.ok).toBe(true);
    expect(cancelled.wallet.openOrders).toHaveLength(0);
    expect(cancelled.wallet.holdings.SOLUSDT).toBeCloseTo(10, 8);
    expect(cancelled.wallet.reservedHoldings.SOLUSDT ?? 0).toBeCloseTo(0, 8);
  });

  it("marks positions to market and reports unrealized P&L", () => {
    const wallet = placeOrder(createInitialWallet(), {
      side: "buy",
      orderType: "market",
      symbol: "BTCUSDT",
      quantity: 0.1,
      marketPrice: 50_000,
    }).wallet;

    const marked = markToMarket(wallet, { BTCUSDT: 55_000 });
    expect(marked.positions).toHaveLength(1);
    expect(marked.positions[0].unrealizedPnl).toBeCloseTo(500, 6);
    expect(marked.summary.totalEquity).toBeGreaterThan(wallet.usdt);
  });

  it("round-trips wallet persistence and can reset", () => {
    const wallet = placeOrder(createInitialWallet(), {
      side: "buy",
      orderType: "market",
      symbol: "XRPUSDT",
      quantity: 100,
      marketPrice: 0.6,
    }).wallet;

    const restored = deserializeWallet(serializeWallet(wallet));
    expect(restored.holdings.XRPUSDT).toBeCloseTo(100, 8);
    expect(resetWallet().usdt).toBe(STARTING_USDT);
    expect(resetWallet().trades).toEqual([]);
  });

  it("computes a max buy quantity that includes fees", () => {
    const wallet = createInitialWallet();
    const qty = maxBuyQuantity(wallet, 50_000, 1);
    const cost = qty * 50_000 * (1 + FEE_RATE);
    expect(cost).toBeLessThanOrEqual(STARTING_USDT + 1e-8);
    expect(qty).toBeGreaterThan(0);

    const bought = placeOrder(wallet, {
      side: "buy",
      orderType: "market",
      symbol: "BTCUSDT",
      quantity: qty,
      marketPrice: 50_000,
    });
    expect(bought.ok).toBe(true);
  });
});
