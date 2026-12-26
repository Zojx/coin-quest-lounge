import { getPair } from "@/lib/symbols";

export const STARTING_USDT = 10_000;
export const FEE_RATE = 0.001;
export const PAPER_WALLET_STORAGE_KEY = "coin-quest-paper-wallet-v1";

export type OrderSide = "buy" | "sell";
export type OrderType = "market" | "limit";
export type TradeStatus = "completed" | "pending" | "cancelled" | "failed";

export interface LimitOrder {
  id: string;
  side: OrderSide;
  symbol: string;
  quantity: number;
  limitPrice: number;
  reservedUsdt: number;
  reservedQuantity: number;
  createdAt: number;
}

export interface PaperTrade {
  id: string;
  orderId?: string;
  side: OrderSide;
  symbol: string;
  quantity: number;
  price: number;
  total: number;
  fee: number;
  orderType: OrderType;
  status: TradeStatus;
  timestamp: number;
  note?: string;
}

export interface PaperWallet {
  usdt: number;
  reservedUsdt: number;
  holdings: Record<string, number>;
  reservedHoldings: Record<string, number>;
  avgCost: Record<string, number>;
  openOrders: LimitOrder[];
  trades: PaperTrade[];
  startingBalance: number;
  dayStartEquity: number;
  dayStartDate: string;
  createdAt: number;
}

export interface PlaceOrderInput {
  side: OrderSide;
  orderType: OrderType;
  symbol: string;
  quantity: number;
  limitPrice?: number;
  marketPrice: number;
}

export interface PaperTradingResult {
  ok: boolean;
  wallet: PaperWallet;
  error?: string;
  trade?: PaperTrade;
  order?: LimitOrder;
}

export interface PositionView {
  symbol: string;
  base: string;
  quantity: number;
  reservedQuantity: number;
  avgCost: number;
  marketPrice: number;
  marketValue: number;
  unrealizedPnl: number;
  unrealizedPnlPercent: number;
}

export interface PortfolioSummary {
  cash: number;
  reservedUsdt: number;
  holdingsValue: number;
  totalEquity: number;
  todayChange: number;
  todayChangePercent: number;
  totalPnl: number;
  totalPnlPercent: number;
  tradeCount: number;
  tradedVolume: number;
}

function utcDateStamp(timestamp = Date.now()): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.floor(performance.now() * 1000)}`;
}

function cloneWallet(wallet: PaperWallet): PaperWallet {
  return {
    ...wallet,
    holdings: { ...wallet.holdings },
    reservedHoldings: { ...wallet.reservedHoldings },
    avgCost: { ...wallet.avgCost },
    openOrders: wallet.openOrders.map((order) => ({ ...order })),
    trades: wallet.trades.map((trade) => ({ ...trade })),
  };
}

function roundQty(value: number): number {
  return Math.floor(value * 1e8 + 1e-12) / 1e8;
}

function roundMoney(value: number): number {
  return Number(value.toFixed(8));
}

export function createInitialWallet(now = Date.now()): PaperWallet {
  return {
    usdt: STARTING_USDT,
    reservedUsdt: 0,
    holdings: {},
    reservedHoldings: {},
    avgCost: {},
    openOrders: [],
    trades: [],
    startingBalance: STARTING_USDT,
    dayStartEquity: STARTING_USDT,
    dayStartDate: utcDateStamp(now),
    createdAt: now,
  };
}

export function availableHolding(wallet: PaperWallet, symbol: string): number {
  return wallet.holdings[symbol] ?? 0;
}

export function totalHolding(wallet: PaperWallet, symbol: string): number {
  return (wallet.holdings[symbol] ?? 0) + (wallet.reservedHoldings[symbol] ?? 0);
}

function applyBuyFill(
  wallet: PaperWallet,
  symbol: string,
  quantity: number,
  price: number,
  orderType: OrderType,
  timestamp: number,
  orderId?: string,
): PaperTrade {
  const total = quantity * price;
  const fee = total * FEE_RATE;
  const previousQty = totalHolding(wallet, symbol);
  const previousCost = wallet.avgCost[symbol] ?? 0;
  const nextQty = previousQty + quantity;
  wallet.usdt = roundMoney(wallet.usdt - total - fee);
  wallet.holdings[symbol] = roundQty((wallet.holdings[symbol] ?? 0) + quantity);
  wallet.avgCost[symbol] = nextQty > 0 ? (previousQty * previousCost + quantity * price) / nextQty : 0;

  const trade: PaperTrade = {
    id: createId("trade"),
    orderId,
    side: "buy",
    symbol,
    quantity,
    price,
    total,
    fee,
    orderType,
    status: "completed",
    timestamp,
  };
  wallet.trades = [trade, ...wallet.trades];
  return trade;
}

function applySellFill(
  wallet: PaperWallet,
  symbol: string,
  quantity: number,
  price: number,
  orderType: OrderType,
  timestamp: number,
  orderId?: string,
): PaperTrade {
  const total = quantity * price;
  const fee = total * FEE_RATE;
  wallet.usdt = roundMoney(wallet.usdt + total - fee);
  const remaining = roundQty((wallet.holdings[symbol] ?? 0) - quantity);
  if (remaining <= 1e-12) {
    delete wallet.holdings[symbol];
    if ((wallet.reservedHoldings[symbol] ?? 0) <= 1e-12) {
      delete wallet.avgCost[symbol];
    }
  } else {
    wallet.holdings[symbol] = remaining;
  }

  const trade: PaperTrade = {
    id: createId("trade"),
    orderId,
    side: "sell",
    symbol,
    quantity,
    price,
    total,
    fee,
    orderType,
    status: "completed",
    timestamp,
  };
  wallet.trades = [trade, ...wallet.trades];
  return trade;
}

export function placeOrder(wallet: PaperWallet, input: PlaceOrderInput, now = Date.now()): PaperTradingResult {
  const next = cloneWallet(wallet);
  const quantity = roundQty(input.quantity);
  const pair = getPair(input.symbol);

  if (!Number.isFinite(quantity) || quantity <= 0) {
    return { ok: false, wallet, error: "Enter a valid quantity greater than zero." };
  }
  if (!Number.isFinite(input.marketPrice) || input.marketPrice <= 0) {
    return { ok: false, wallet, error: "Live market price is unavailable." };
  }

  if (input.orderType === "market") {
    if (input.side === "buy") {
      const total = quantity * input.marketPrice;
      const fee = total * FEE_RATE;
      if (next.usdt + 1e-10 < total + fee) {
        return { ok: false, wallet, error: `Insufficient USDT. Need ${ (total + fee).toFixed(2) } including fees.` };
      }
      const trade = applyBuyFill(next, input.symbol, quantity, input.marketPrice, "market", now);
      return { ok: true, wallet: next, trade };
    }

    if (availableHolding(next, input.symbol) + 1e-12 < quantity) {
      return { ok: false, wallet, error: `Insufficient ${pair.base} available to sell.` };
    }
    const trade = applySellFill(next, input.symbol, quantity, input.marketPrice, "market", now);
    return { ok: true, wallet: next, trade };
  }

  const limitPrice = input.limitPrice ?? 0;
  if (!Number.isFinite(limitPrice) || limitPrice <= 0) {
    return { ok: false, wallet, error: "Enter a valid limit price." };
  }

  if (input.side === "buy") {
    const reservedUsdt = quantity * limitPrice * (1 + FEE_RATE);
    if (next.usdt + 1e-10 < reservedUsdt) {
      return { ok: false, wallet, error: `Insufficient USDT to reserve ${reservedUsdt.toFixed(2)} for this limit buy.` };
    }
    next.usdt = roundMoney(next.usdt - reservedUsdt);
    next.reservedUsdt = roundMoney(next.reservedUsdt + reservedUsdt);
    const order: LimitOrder = {
      id: createId("order"),
      side: "buy",
      symbol: input.symbol,
      quantity,
      limitPrice,
      reservedUsdt,
      reservedQuantity: 0,
      createdAt: now,
    };
    next.openOrders = [order, ...next.openOrders];
    const pending: PaperTrade = {
      id: createId("trade"),
      orderId: order.id,
      side: "buy",
      symbol: input.symbol,
      quantity,
      price: limitPrice,
      total: quantity * limitPrice,
      fee: quantity * limitPrice * FEE_RATE,
      orderType: "limit",
      status: "pending",
      timestamp: now,
      note: `Limit buy reserved at ${limitPrice}`,
    };
    next.trades = [pending, ...next.trades];
    const filled = tryFillLimitOrder(next, order, input.marketPrice, now);
    return { ok: true, wallet: filled.wallet, order, trade: filled.trade ?? pending };
  }

  if (availableHolding(next, input.symbol) + 1e-12 < quantity) {
    return { ok: false, wallet, error: `Insufficient ${pair.base} available to reserve for this limit sell.` };
  }
  next.holdings[input.symbol] = roundQty((next.holdings[input.symbol] ?? 0) - quantity);
  next.reservedHoldings[input.symbol] = roundQty((next.reservedHoldings[input.symbol] ?? 0) + quantity);
  const order: LimitOrder = {
    id: createId("order"),
    side: "sell",
    symbol: input.symbol,
    quantity,
    limitPrice,
    reservedUsdt: 0,
    reservedQuantity: quantity,
    createdAt: now,
  };
  next.openOrders = [order, ...next.openOrders];
  const pending: PaperTrade = {
    id: createId("trade"),
    orderId: order.id,
    side: "sell",
    symbol: input.symbol,
    quantity,
    price: limitPrice,
    total: quantity * limitPrice,
    fee: quantity * limitPrice * FEE_RATE,
    orderType: "limit",
    status: "pending",
    timestamp: now,
    note: `Limit sell reserved at ${limitPrice}`,
  };
  next.trades = [pending, ...next.trades];
  const filled = tryFillLimitOrder(next, order, input.marketPrice, now);
  return { ok: true, wallet: filled.wallet, order, trade: filled.trade ?? pending };
}

function tryFillLimitOrder(
  wallet: PaperWallet,
  order: LimitOrder,
  marketPrice: number,
  now: number,
): { wallet: PaperWallet; trade?: PaperTrade } {
  const shouldFill =
    (order.side === "buy" && marketPrice <= order.limitPrice) ||
    (order.side === "sell" && marketPrice >= order.limitPrice);
  if (!shouldFill) return { wallet };

  const next = wallet;
  next.openOrders = next.openOrders.filter((item) => item.id !== order.id);

  if (order.side === "buy") {
    next.reservedUsdt = roundMoney(next.reservedUsdt - order.reservedUsdt);
    next.usdt = roundMoney(next.usdt + order.reservedUsdt);
    const fillPrice = Math.min(order.limitPrice, marketPrice);
    const trade = applyBuyFill(next, order.symbol, order.quantity, fillPrice, "limit", now, order.id);
    next.trades = next.trades.map((item) =>
      item.orderId === order.id && item.status === "pending"
        ? { ...item, status: "cancelled", note: "Replaced by filled limit order" }
        : item,
    );
    next.trades = [trade, ...next.trades.filter((item) => item.id !== trade.id)];
    return { wallet: next, trade };
  }

  next.reservedHoldings[order.symbol] = roundQty((next.reservedHoldings[order.symbol] ?? 0) - order.quantity);
  next.holdings[order.symbol] = roundQty((next.holdings[order.symbol] ?? 0) + order.quantity);
  const fillPrice = Math.max(order.limitPrice, marketPrice);
  const trade = applySellFill(next, order.symbol, order.quantity, fillPrice, "limit", now, order.id);
  next.trades = next.trades.map((item) =>
    item.orderId === order.id && item.status === "pending"
      ? { ...item, status: "cancelled", note: "Replaced by filled limit order" }
      : item,
  );
  next.trades = [trade, ...next.trades.filter((item) => item.id !== trade.id)];
  return { wallet: next, trade };
}

export function processOpenOrders(
  wallet: PaperWallet,
  prices: Record<string, number>,
  now = Date.now(),
): PaperWallet {
  let next = cloneWallet(wallet);
  const orders = [...next.openOrders];
  for (const order of orders) {
    const marketPrice = prices[order.symbol];
    if (!Number.isFinite(marketPrice) || marketPrice <= 0) continue;
    next = tryFillLimitOrder(next, order, marketPrice, now).wallet;
  }
  return next;
}

export function cancelOrder(wallet: PaperWallet, orderId: string, now = Date.now()): PaperTradingResult {
  const next = cloneWallet(wallet);
  const order = next.openOrders.find((item) => item.id === orderId);
  if (!order) return { ok: false, wallet, error: "Open order not found." };

  next.openOrders = next.openOrders.filter((item) => item.id !== orderId);
  if (order.side === "buy") {
    next.reservedUsdt = roundMoney(next.reservedUsdt - order.reservedUsdt);
    next.usdt = roundMoney(next.usdt + order.reservedUsdt);
  } else {
    next.reservedHoldings[order.symbol] = roundQty(
      (next.reservedHoldings[order.symbol] ?? 0) - order.reservedQuantity,
    );
    next.holdings[order.symbol] = roundQty((next.holdings[order.symbol] ?? 0) + order.reservedQuantity);
  }

  next.trades = next.trades.map((trade) =>
    trade.orderId === order.id && trade.status === "pending"
      ? { ...trade, status: "cancelled", timestamp: now, note: "Limit order cancelled" }
      : trade,
  );

  return { ok: true, wallet: next, order };
}

export function markToMarket(
  wallet: PaperWallet,
  prices: Record<string, number>,
  now = Date.now(),
): { wallet: PaperWallet; summary: PortfolioSummary; positions: PositionView[] } {
  const next = cloneWallet(wallet);
  const today = utcDateStamp(now);
  const positions: PositionView[] = [];
  const symbols = new Set([...Object.keys(next.holdings), ...Object.keys(next.reservedHoldings)]);

  let holdingsValue = 0;
  for (const symbol of symbols) {
    const quantity = totalHolding(next, symbol);
    if (quantity <= 1e-12) continue;
    const marketPrice = prices[symbol] ?? next.avgCost[symbol] ?? 0;
    const marketValue = quantity * marketPrice;
    holdingsValue += marketValue;
    const avgCost = next.avgCost[symbol] ?? 0;
    const unrealizedPnl = (marketPrice - avgCost) * quantity;
    positions.push({
      symbol,
      base: getPair(symbol).base,
      quantity,
      reservedQuantity: next.reservedHoldings[symbol] ?? 0,
      avgCost,
      marketPrice,
      marketValue,
      unrealizedPnl,
      unrealizedPnlPercent: avgCost > 0 ? ((marketPrice - avgCost) / avgCost) * 100 : 0,
    });
  }

  const totalEquity = next.usdt + next.reservedUsdt + holdingsValue;
  if (next.dayStartDate !== today) {
    next.dayStartDate = today;
    next.dayStartEquity = totalEquity;
  }

  const todayChange = totalEquity - next.dayStartEquity;
  const totalPnl = totalEquity - next.startingBalance;
  const completed = next.trades.filter((trade) => trade.status === "completed");

  return {
    wallet: next,
    positions: positions.sort((a, b) => b.marketValue - a.marketValue),
    summary: {
      cash: next.usdt,
      reservedUsdt: next.reservedUsdt,
      holdingsValue,
      totalEquity,
      todayChange,
      todayChangePercent: next.dayStartEquity > 0 ? (todayChange / next.dayStartEquity) * 100 : 0,
      totalPnl,
      totalPnlPercent: next.startingBalance > 0 ? (totalPnl / next.startingBalance) * 100 : 0,
      tradeCount: completed.length,
      tradedVolume: completed.reduce((sum, trade) => sum + trade.total, 0),
    },
  };
}

export function resetWallet(now = Date.now()): PaperWallet {
  return createInitialWallet(now);
}

export function serializeWallet(wallet: PaperWallet): string {
  return JSON.stringify(wallet);
}

export function deserializeWallet(raw: string | null): PaperWallet {
  if (!raw) return createInitialWallet();
  try {
    const parsed = JSON.parse(raw) as PaperWallet;
    if (!parsed || typeof parsed.usdt !== "number" || !parsed.holdings || !Array.isArray(parsed.trades)) {
      return createInitialWallet();
    }
    return {
      ...createInitialWallet(parsed.createdAt),
      ...parsed,
      holdings: parsed.holdings ?? {},
      reservedHoldings: parsed.reservedHoldings ?? {},
      avgCost: parsed.avgCost ?? {},
      openOrders: parsed.openOrders ?? [],
      trades: parsed.trades ?? [],
    };
  } catch {
    return createInitialWallet();
  }
}

export function loadWallet(): PaperWallet {
  if (typeof localStorage === "undefined") return createInitialWallet();
  return deserializeWallet(localStorage.getItem(PAPER_WALLET_STORAGE_KEY));
}

export function saveWallet(wallet: PaperWallet): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(PAPER_WALLET_STORAGE_KEY, serializeWallet(wallet));
}

export function maxBuyQuantity(wallet: PaperWallet, price: number, percent = 1): number {
  if (price <= 0) return 0;
  return roundQty((wallet.usdt * percent) / (price * (1 + FEE_RATE)));
}

export function maxSellQuantity(wallet: PaperWallet, symbol: string, percent = 1): number {
  return roundQty(availableHolding(wallet, symbol) * percent);
}
