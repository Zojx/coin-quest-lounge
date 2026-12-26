import { TrendingUp, TrendingDown, DollarSign, Wallet, RotateCcw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTrading } from "@/hooks/useTrading";
import { formatPercent, formatSignedUsd, formatUsd } from "@/lib/format";

export const PortfolioOverview = () => {
  const { summary, resetPortfolio } = useTrading();

  return (
    <div className="mb-8 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Paper Portfolio</h2>
          <p className="text-sm text-muted-foreground">
            Simulated balances persist in this browser. No real funds are used.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={resetPortfolio}>
          <RotateCcw className="h-4 w-4 mr-2" />
          Reset Portfolio
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-card to-secondary/50 border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Equity</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatUsd(summary.totalEquity)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Cash {formatUsd(summary.cash)}
              {summary.reservedUsdt > 0 ? ` · Reserved ${formatUsd(summary.reservedUsdt)}` : ""}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-card to-secondary/50 border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Today&apos;s Change</CardTitle>
            {summary.todayChange >= 0 ? (
              <TrendingUp className="h-4 w-4 text-success" />
            ) : (
              <TrendingDown className="h-4 w-4 text-danger" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${summary.todayChange >= 0 ? "text-success" : "text-danger"}`}>
              {formatSignedUsd(summary.todayChange)}
            </div>
            <p className={`text-xs ${summary.todayChangePercent >= 0 ? "text-success" : "text-danger"}`}>
              {formatPercent(summary.todayChangePercent)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-card to-secondary/50 border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total P&L</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${summary.totalPnl >= 0 ? "text-success" : "text-danger"}`}>
              {formatSignedUsd(summary.totalPnl)}
            </div>
            <p className={`text-xs ${summary.totalPnlPercent >= 0 ? "text-success" : "text-danger"}`}>
              {formatPercent(summary.totalPnlPercent)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-card to-secondary/50 border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Paper Volume</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatUsd(summary.tradedVolume)}</div>
            <p className="text-xs text-muted-foreground">Across {summary.tradeCount} filled trades</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
