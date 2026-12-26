import { Briefcase } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTrading } from "@/hooks/useTrading";
import { formatPercent, formatPrice, formatQuantity, formatSignedUsd, formatUsd } from "@/lib/format";

export const OpenPositions = () => {
  const { positions, wallet, cancelOpenOrder, setSelectedSymbol } = useTrading();

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-8">
      <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            Open Positions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {positions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No open positions yet. Use the trade ticket to buy a supported pair with paper USDT.
            </p>
          ) : (
            <div className="space-y-3">
              {positions.map((position) => (
                <button
                  key={position.symbol}
                  type="button"
                  onClick={() => setSelectedSymbol(position.symbol)}
                  className="w-full text-left p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold">{position.base}/USDT</div>
                      <div className="text-sm text-muted-foreground">
                        {formatQuantity(position.quantity, position.base)}
                        {position.reservedQuantity > 0
                          ? ` · ${formatQuantity(position.reservedQuantity)} reserved`
                          : ""}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{formatUsd(position.marketValue)}</div>
                      <div className={`text-sm ${position.unrealizedPnl >= 0 ? "text-success" : "text-danger"}`}>
                        {formatSignedUsd(position.unrealizedPnl)} ({formatPercent(position.unrealizedPnlPercent)})
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                    <span>Avg cost {formatPrice(position.avgCost)}</span>
                    <span>Mark {formatPrice(position.marketPrice)}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
        <CardHeader>
          <CardTitle className="text-foreground">Open Limit Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {wallet.openOrders.length === 0 ? (
            <p className="text-sm text-muted-foreground">No resting limit orders.</p>
          ) : (
            <div className="space-y-3">
              {wallet.openOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 p-4 rounded-lg bg-secondary/30"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge className={order.side === "buy" ? "bg-success/20 text-success" : "bg-danger/20 text-danger"}>
                        {order.side.toUpperCase()}
                      </Badge>
                      <span className="font-medium">{order.symbol.replace("USDT", "/USDT")}</span>
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">
                      {formatQuantity(order.quantity)} @ {formatPrice(order.limitPrice)}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => cancelOpenOrder(order.id)}>
                    Cancel
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
