import { useMemo, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTrading } from "@/hooks/useTrading";
import { getPair } from "@/lib/symbols";
import { formatPercent, formatPrice, formatQuantity, formatUsd, quantityDecimals } from "@/lib/format";
import { FEE_RATE, maxBuyQuantity, maxSellQuantity } from "@/lib/paperTrading";

export const TradingInterface = () => {
  const { selectedSymbol, selectedTicker, wallet, placeTrade } = useTrading();
  const pair = getPair(selectedSymbol);
  const [amount, setAmount] = useState("");
  const [price, setPrice] = useState("");
  const [orderType, setOrderType] = useState<"market" | "limit">("market");
  const [side, setSide] = useState<"buy" | "sell">("buy");

  const livePrice = selectedTicker?.lastPrice ?? 0;
  const executionPrice = orderType === "limit" ? Number(price) || 0 : livePrice;
  const quantity = Number(amount) || 0;
  const notional = quantity * (executionPrice || livePrice);
  const fee = notional * FEE_RATE;
  const availableBase = wallet.holdings[selectedSymbol] ?? 0;

  const totalLabel = useMemo(() => {
    if (!quantity || !(executionPrice || livePrice)) return "$0.00";
    return formatUsd(notional + (side === "buy" ? fee : -fee));
  }, [quantity, executionPrice, livePrice, notional, fee, side]);

  const applyPercent = (percent: number) => {
    if (side === "buy") {
      const qty = maxBuyQuantity(wallet, executionPrice || livePrice, percent);
      setAmount(qty > 0 ? qty.toFixed(quantityDecimals(livePrice || 1)) : "");
      return;
    }
    const qty = maxSellQuantity(wallet, selectedSymbol, percent);
    setAmount(qty > 0 ? qty.toFixed(quantityDecimals(livePrice || 1)) : "");
  };

  const submit = () => {
    const ok = placeTrade({
      side,
      orderType,
      symbol: selectedSymbol,
      quantity,
      limitPrice: orderType === "limit" ? Number(price) : undefined,
    });
    if (ok) {
      setAmount("");
      if (orderType === "limit") setPrice("");
    }
  };

  return (
    <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
      <CardHeader>
        <CardTitle className="text-foreground">
          Trade {pair.base}/{pair.quote}
        </CardTitle>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-foreground font-bold">{livePrice ? formatPrice(livePrice) : "Loading..."}</span>
          {selectedTicker && (
            <span
              className={`flex items-center gap-1 ${
                selectedTicker.priceChangePercent >= 0 ? "text-success" : "text-danger"
              }`}
            >
              {selectedTicker.priceChangePercent >= 0 ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {formatPercent(selectedTicker.priceChangePercent)}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Available {formatUsd(wallet.usdt)} · {formatQuantity(availableBase, pair.base)}
        </p>
      </CardHeader>
      <CardContent>
        <Tabs value={side} onValueChange={(value) => setSide(value as "buy" | "sell")} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="buy" className="data-[state=active]:bg-success/20 data-[state=active]:text-success">
              Buy
            </TabsTrigger>
            <TabsTrigger value="sell" className="data-[state=active]:bg-danger/20 data-[state=active]:text-danger">
              Sell
            </TabsTrigger>
          </TabsList>

          <TabsContent value={side} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="orderType">Order Type</Label>
              <Select value={orderType} onValueChange={(value) => setOrderType(value as "market" | "limit")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="market">Market Order</SelectItem>
                  <SelectItem value="limit">Limit Order</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {orderType === "limit" && (
              <div className="space-y-2">
                <Label htmlFor="price">Limit Price (USDT)</Label>
                <Input
                  id="price"
                  placeholder={livePrice ? String(livePrice) : "0.00"}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="amount">Amount ({pair.base})</Label>
              <Input
                id="amount"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="flex gap-2 text-xs">
              {[0.25, 0.5, 0.75, 1].map((percent) => (
                <Button
                  key={percent}
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground"
                  onClick={() => applyPercent(percent)}
                >
                  {percent * 100}%
                </Button>
              ))}
            </div>

            <div className="p-3 bg-secondary/50 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total:</span>
                <span className="text-foreground font-medium">{totalLabel}</span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span className="text-muted-foreground">Fee (0.1%):</span>
                <span className="text-foreground">{formatUsd(fee || 0)}</span>
              </div>
            </div>

            <Button
              className={`w-full text-white ${
                side === "buy"
                  ? "bg-gradient-to-r from-success to-success/80 hover:from-success/90 hover:to-success/70"
                  : "bg-gradient-to-r from-danger to-danger/80 hover:from-danger/90 hover:to-danger/70"
              }`}
              onClick={submit}
              disabled={!livePrice}
            >
              {side === "buy" ? `Buy ${pair.base}` : `Sell ${pair.base}`}
            </Button>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
