import { Clock, CheckCircle, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Transaction {
  id: string;
  type: "buy" | "sell";
  asset: string;
  amount: number;
  price: number;
  total: number;
  status: "completed" | "pending" | "failed";
  timestamp: string;
}

export const TransactionHistory = () => {
  const transactions: Transaction[] = [
    {
      id: "1",
      type: "buy",
      asset: "BTC",
      amount: 0.5,
      price: 67150.00,
      total: 33575.00,
      status: "completed",
      timestamp: "2024-01-15 14:32"
    },
    {
      id: "2",
      type: "sell",
      asset: "ETH",
      amount: 2.3,
      price: 3890.45,
      total: 8948.04,
      status: "completed",
      timestamp: "2024-01-15 12:18"
    },
    {
      id: "3",
      type: "buy",
      asset: "SOL",
      amount: 50,
      price: 195.32,
      total: 9766.00,
      status: "pending",
      timestamp: "2024-01-15 11:45"
    },
    {
      id: "4",
      type: "buy",
      asset: "ADA",
      amount: 10000,
      price: 0.4456,
      total: 4456.00,
      status: "completed",
      timestamp: "2024-01-15 09:23"
    },
    {
      id: "5",
      type: "sell",
      asset: "DOT",
      amount: 150,
      price: 7.12,
      total: 1068.00,
      status: "failed",
      timestamp: "2024-01-15 08:17"
    }
  ];

  const getStatusIcon = (status: Transaction["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-success" />;
      case "pending":
        return <Clock className="h-4 w-4 text-warning" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-danger" />;
    }
  };

  const getStatusBadge = (status: Transaction["status"]) => {
    const variants = {
      completed: "bg-success/20 text-success",
      pending: "bg-warning/20 text-warning",
      failed: "bg-danger/20 text-danger"
    };

    return (
      <Badge className={variants[status]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
      <CardHeader>
        <CardTitle className="text-foreground flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          Recent Transactions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
            >
              <div className="flex items-center space-x-4">
                {getStatusIcon(transaction.status)}
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`font-semibold ${
                      transaction.type === "buy" ? "text-success" : "text-danger"
                    }`}>
                      {transaction.type.toUpperCase()}
                    </span>
                    <span className="text-foreground font-medium">{transaction.asset}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {transaction.timestamp}
                  </div>
                </div>
              </div>

              <div className="text-right hidden md:block">
                <div className="text-foreground font-medium">
                  {transaction.amount} {transaction.asset}
                </div>
                <div className="text-sm text-muted-foreground">
                  @ ${transaction.price.toLocaleString()}
                </div>
              </div>

              <div className="text-right">
                <div className="text-foreground font-bold">
                  ${transaction.total.toLocaleString()}
                </div>
                {getStatusBadge(transaction.status)}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};