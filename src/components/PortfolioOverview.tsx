import { TrendingUp, TrendingDown, DollarSign, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const PortfolioOverview = () => {
  const portfolioData = {
    totalBalance: 125467.89,
    todayChange: 2347.65,
    todayChangePercent: 1.87,
    totalPnL: 15234.67,
    totalPnLPercent: 13.8
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card className="bg-gradient-to-br from-card to-secondary/50 border-border/50">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Balance
          </CardTitle>
          <Wallet className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">
            ${portfolioData.totalBalance.toLocaleString()}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-card to-secondary/50 border-border/50">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Today's Change
          </CardTitle>
          {portfolioData.todayChange >= 0 ? (
            <TrendingUp className="h-4 w-4 text-success" />
          ) : (
            <TrendingDown className="h-4 w-4 text-danger" />
          )}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${portfolioData.todayChange >= 0 ? 'text-success' : 'text-danger'}`}>
            {portfolioData.todayChange >= 0 ? '+' : ''}${portfolioData.todayChange.toLocaleString()}
          </div>
          <p className={`text-xs ${portfolioData.todayChangePercent >= 0 ? 'text-success' : 'text-danger'}`}>
            {portfolioData.todayChangePercent >= 0 ? '+' : ''}{portfolioData.todayChangePercent}%
          </p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-card to-secondary/50 border-border/50">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total P&L
          </CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${portfolioData.totalPnL >= 0 ? 'text-success' : 'text-danger'}`}>
            {portfolioData.totalPnL >= 0 ? '+' : ''}${portfolioData.totalPnL.toLocaleString()}
          </div>
          <p className={`text-xs ${portfolioData.totalPnLPercent >= 0 ? 'text-success' : 'text-danger'}`}>
            {portfolioData.totalPnLPercent >= 0 ? '+' : ''}{portfolioData.totalPnLPercent}%
          </p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-card to-secondary/50 border-border/50">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            24h Volume
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">
            $24,689
          </div>
          <p className="text-xs text-muted-foreground">
            Across 12 trades
          </p>
        </CardContent>
      </Card>
    </div>
  );
};