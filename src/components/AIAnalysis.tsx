import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Brain, TrendingUp, TrendingDown, AlertTriangle, Target } from "lucide-react";
import { useTrading } from "@/hooks/useTrading";
import { getPair } from "@/lib/symbols";

export const AIAnalysis = () => {
  const { selectedSymbol, analysis, isKlineLoading, klineError } = useTrading();
  const pair = getPair(selectedSymbol);

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "bullish":
        return <TrendingUp className="h-4 w-4 text-success" />;
      case "bearish":
        return <TrendingDown className="h-4 w-4 text-danger" />;
      default:
        return <Target className="h-4 w-4 text-warning" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case "bullish":
        return "bg-success/10 border-success/20 text-success";
      case "bearish":
        return "bg-danger/10 border-danger/20 text-danger";
      default:
        return "bg-warning/10 border-warning/20 text-warning";
    }
  };

  const signalClass =
    analysis?.signal === "Buy"
      ? "bg-success/10 text-success border-success/20"
      : analysis?.signal === "Sell"
        ? "bg-danger/10 text-danger border-danger/20"
        : "bg-warning/10 text-warning border-warning/20";

  return (
    <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Technical Signal Analysis</CardTitle>
          </div>
          <Badge variant="outline" className={signalClass}>
            {analysis ? `${analysis.signal} · ${pair.base}` : "Waiting for candles"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isKlineLoading && !analysis ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Brain className="h-4 w-4 animate-pulse text-primary" />
              Computing RSI, MACD, trend, and momentum for {pair.base}...
            </div>
            <Progress value={65} className="h-2" />
          </div>
        ) : klineError && !analysis ? (
          <p className="text-sm text-danger">{klineError}</p>
        ) : analysis ? (
          <div className="space-y-4">
            <div className="bg-secondary/30 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Signal Confidence</span>
                <span className="text-lg font-bold text-primary">{analysis.confidence}%</span>
              </div>
              <Progress value={analysis.confidence} className="h-2" />
              <p className="text-sm text-muted-foreground mt-3">{analysis.summary}</p>
            </div>

            <div className="space-y-3">
              {analysis.insights.map((insight) => (
                <div key={insight.title} className={`p-4 rounded-lg border ${getInsightColor(insight.type)}`}>
                  <div className="flex items-start gap-3">
                    {getInsightIcon(insight.type)}
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <Badge variant="outline" className="text-xs">
                          {insight.timeframe}
                        </Badge>
                        <span className="text-xs font-medium">{insight.confidence}% confidence</span>
                      </div>
                      <p className="font-medium text-sm">{insight.title}</p>
                      <p className="text-xs opacity-80">{insight.reasoning}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-primary/5 border border-primary/10 rounded-lg p-3">
              <div className="flex items-center gap-2 text-sm">
                <AlertTriangle className="h-4 w-4 text-primary" />
                <span className="text-primary font-medium">Deterministic technical model</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Signals are computed from live RSI, MACD crossovers, SMA/EMA trend, Bollinger volatility, and 24h
                momentum. The same market inputs always produce the same output.
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Select a market to generate a live technical signal.</p>
        )}
      </CardContent>
    </Card>
  );
};
