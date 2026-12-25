import { TrendingUp, TrendingDown, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTrading } from "@/hooks/useTrading";
import { getPair } from "@/lib/symbols";
import { formatCompactUsd, formatPercent, formatPrice } from "@/lib/format";

export const MarketData = () => {
  const {
    tickers,
    selectedSymbol,
    setSelectedSymbol,
    isMarketLoading,
    marketError,
    marketStale,
  } = useTrading();

  return (
    <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
      <CardHeader>
        <CardTitle className="text-foreground flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Market Overview
        </CardTitle>
        {marketStale && (
          <p className="text-xs text-warning">Showing cached prices because live APIs are unavailable.</p>
        )}
        {marketError && tickers.length === 0 && (
          <p className="text-xs text-danger">{marketError}</p>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {isMarketLoading && tickers.length === 0
            ? Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-[72px] w-full rounded-lg" />
              ))
            : tickers.map((ticker) => {
                const pair = getPair(ticker.symbol);
                const isSelected = selectedSymbol === ticker.symbol;

                return (
                  <div
                    key={ticker.symbol}
                    className={`flex items-center justify-between p-4 hover:bg-muted/50 rounded-lg transition-colors cursor-pointer ${
                      isSelected ? "bg-primary/10 border border-primary/20" : "bg-secondary/30"
                    }`}
                    onClick={() => setSelectedSymbol(ticker.symbol)}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          isSelected ? "bg-primary text-primary-foreground" : "bg-primary/20"
                        }`}
                      >
                        <span className={`text-xs font-bold ${isSelected ? "" : "text-primary"}`}>
                          {pair.base.slice(0, 2)}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium">{pair.name}</div>
                        <div className="text-sm text-muted-foreground">{pair.base}</div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-semibold">{formatPrice(ticker.lastPrice)}</div>
                      <div
                        className={`flex items-center gap-1 text-sm ${
                          ticker.priceChangePercent >= 0 ? "text-success" : "text-danger"
                        }`}
                      >
                        {ticker.priceChangePercent >= 0 ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {formatPercent(ticker.priceChangePercent)}
                      </div>
                    </div>

                    <div className="text-right text-sm text-muted-foreground hidden sm:block">
                      <div>Vol: {formatCompactUsd(ticker.quoteVolume)}</div>
                      <div>MCap: {ticker.marketCap ? formatCompactUsd(ticker.marketCap) : "—"}</div>
                    </div>

                    <Button variant="ghost" size="sm" className="ml-2">
                      <Star className={`h-4 w-4 ${isSelected ? "fill-primary text-primary" : ""}`} />
                    </Button>
                  </div>
                );
              })}
        </div>
      </CardContent>
    </Card>
  );
};
