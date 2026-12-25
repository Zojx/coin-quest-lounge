import { Clock, CheckCircle, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTrading } from "@/hooks/useTrading";
import { getPair } from "@/lib/symbols";
import { formatPrice, formatQuantity, formatTimestamp, formatUsd } from "@/lib/format";
import type { PaperTrade } from "@/lib/paperTrading";

export const TransactionHistory = () => {
  const { wallet } = useTrading();
  const transactions = wallet.trades;

  const getStatusIcon = (status: PaperTrade["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-success" />;
      case "pending":
        return <Clock className="h-4 w-4 text-warning" />;
      default:
        return <XCircle className="h-4 w-4 text-danger" />;
    }
  };

  const getStatusBadge = (status: PaperTrade["status"]) => {
    const variants = {
      completed: "bg-success/20 text-success",
      pending: "bg-warning/20 text-warning",
      cancelled: "bg-muted text-muted-foreground",
      failed: "bg-danger/20 text-danger",
    };

    return <Badge className={variants[status]}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
  };

  return (
    <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
      <CardHeader>
        <CardTitle className="text-foreground flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          Transaction History
        </CardTitle>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No paper trades yet.</p>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => {
              const pair = getPair(transaction.symbol);
              return (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    {getStatusIcon(transaction.status)}
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-semibold ${
                            transaction.side === "buy" ? "text-success" : "text-danger"
                          }`}
                        >
                          {transaction.side.toUpperCase()}
                        </span>
                        <span className="text-foreground font-medium">{pair.base}</span>
                        <span className="text-xs text-muted-foreground uppercase">{transaction.orderType}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">{formatTimestamp(transaction.timestamp)}</div>
                    </div>
                  </div>

                  <div className="text-right hidden md:block">
                    <div className="text-foreground font-medium">
                      {formatQuantity(transaction.quantity, pair.base)}
                    </div>
                    <div className="text-sm text-muted-foreground">@ {formatPrice(transaction.price)}</div>
                  </div>

                  <div className="text-right">
                    <div className="text-foreground font-bold">{formatUsd(transaction.total)}</div>
                    {getStatusBadge(transaction.status)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
