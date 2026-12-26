import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarChart3, TrendingUp, TrendingDown } from "lucide-react";
import { useTrading } from "@/hooks/useTrading";
import { SUPPORTED_PAIRS, getPair } from "@/lib/symbols";
import { formatPercent, formatPrice } from "@/lib/format";

export const TradingViewChart = () => {
  const { selectedSymbol, setSelectedSymbol, tickerBySymbol } = useTrading();
  const container = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const selectedTicker = tickerBySymbol[selectedSymbol];
  const selectedPair = getPair(selectedSymbol);

  useEffect(() => {
    setIsLoading(true);
    const node = container.current;
    if (!node) return;

    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;
    const timeouts: number[] = [];

    const mountWidget = () => {
      if (cancelled || !container.current) return;
      const host = container.current;
      if (host.clientWidth < 100) {
        timeouts.push(window.setTimeout(mountWidget, 50));
        return;
      }

      host.innerHTML = "";
      const widget = document.createElement("div");
      widget.className = "tradingview-widget-container__widget";
      widget.style.height = "100%";
      widget.style.width = "100%";

      const script = document.createElement("script");
      script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
      script.type = "text/javascript";
      script.async = true;
      script.innerHTML = JSON.stringify({
        autosize: true,
        symbol: `BINANCE:${selectedSymbol}`,
        interval: "15",
        timezone: "Etc/UTC",
        theme: "dark",
        style: "1",
        locale: "en",
        allow_symbol_change: false,
        calendar: false,
        support_host: "https://www.tradingview.com",
        studies: ["RSI@tv-basicstudies", "MACD@tv-basicstudies", "Volume@tv-basicstudies"],
        show_popup_button: true,
        popup_width: "1000",
        popup_height: "650",
        width: "100%",
        height: "100%",
        no_referrer_policy: false,
      });

      host.appendChild(widget);
      host.appendChild(script);

      const notifyResize = () => window.dispatchEvent(new Event("resize"));
      timeouts.push(window.setTimeout(notifyResize, 300));
      timeouts.push(window.setTimeout(notifyResize, 1200));
      timeouts.push(window.setTimeout(() => setIsLoading(false), 2000));

      resizeObserver = new ResizeObserver(() => notifyResize());
      resizeObserver.observe(host);
    };

    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(mountWidget);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      timeouts.forEach((id) => window.clearTimeout(id));
      resizeObserver?.disconnect();
      node.innerHTML = "";
    };
  }, [selectedSymbol]);

  return (
    <div className="space-y-4">
      <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Advanced Chart</CardTitle>
            </div>
            {selectedTicker && (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                  {selectedPair.name}
                </Badge>
                <span className="font-semibold">{formatPrice(selectedTicker.lastPrice)}</span>
                <span
                  className={`flex items-center gap-1 text-sm ${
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
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-wrap gap-2 mb-4">
            {SUPPORTED_PAIRS.map((pair) => (
              <Button
                key={pair.symbol}
                variant={selectedSymbol === pair.symbol ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedSymbol(pair.symbol)}
                className="transition-all duration-200"
              >
                {pair.name}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
        <CardContent className="p-0">
          <div className="relative h-[600px] w-full overflow-hidden">
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-card/80 backdrop-blur-sm z-10">
                <div className="text-center space-y-2">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  <p className="text-sm text-muted-foreground">Loading chart...</p>
                </div>
              </div>
            )}
            <div
              ref={container}
              className="tradingview-widget-container h-full w-full overflow-hidden"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
