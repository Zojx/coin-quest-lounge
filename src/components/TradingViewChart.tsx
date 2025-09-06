import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarChart3, TrendingUp, TrendingDown } from "lucide-react";

interface TradingViewChartProps {
  symbol?: string;
  onSymbolChange?: (symbol: string) => void;
}

export const TradingViewChart = ({ symbol = "BTCUSDT", onSymbolChange }: TradingViewChartProps) => {
  const container = useRef<HTMLDivElement>(null);
  const [selectedSymbol, setSelectedSymbol] = useState(symbol);
  const [isLoading, setIsLoading] = useState(true);

  const popularCoins = [
    { symbol: "BTCUSDT", name: "Bitcoin", price: "$43,892", change: "+1.87%" },
    { symbol: "ETHUSDT", name: "Ethereum", price: "$2,634", change: "+2.34%" },
    { symbol: "BNBUSDT", name: "BNB", price: "$315", change: "-0.45%" },
    { symbol: "SOLUSDT", name: "Solana", price: "$98.45", change: "+3.21%" },
    { symbol: "ADAUSDT", name: "Cardano", price: "$0.485", change: "+1.12%" },
    { symbol: "XRPUSDT", name: "XRP", price: "$0.625", change: "-1.89%" },
  ];

  const handleSymbolChange = (newSymbol: string) => {
    setSelectedSymbol(newSymbol);
    setIsLoading(true);
    onSymbolChange?.(newSymbol);
    
    // Clear the existing widget
    if (container.current) {
      container.current.innerHTML = '';
    }
    
    // Small delay to ensure DOM is ready
    setTimeout(() => {
      initWidget(newSymbol);
    }, 100);
  };

  const initWidget = (currentSymbol: string) => {
    if (container.current && typeof window !== 'undefined') {
      const script = document.createElement("script");
      script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
      script.type = "text/javascript";
      script.async = true;
      script.innerHTML = JSON.stringify({
        autosize: true,
        symbol: `BINANCE:${currentSymbol}`,
        interval: "15",
        timezone: "Etc/UTC",
        theme: "dark",
        style: "1",
        locale: "en",
        allow_symbol_change: true,
        calendar: false,
        support_host: "https://www.tradingview.com",
        container_id: "tradingview_chart",
        studies: [
          "RSI@tv-basicstudies",
          "MACD@tv-basicstudies",
          "Volume@tv-basicstudies"
        ],
        show_popup_button: true,
        popup_width: "1000",
        popup_height: "650",
        no_referrer_policy: false
      });

      // Clear existing content and add new script
      container.current.innerHTML = '';
      const chartContainer = document.createElement('div');
      chartContainer.id = 'tradingview_chart';
      chartContainer.style.height = '100%';
      chartContainer.style.width = '100%';
      
      container.current.appendChild(chartContainer);
      container.current.appendChild(script);
      
      // Set loading to false after a short delay
      setTimeout(() => setIsLoading(false), 2000);
    }
  };

  useEffect(() => {
    initWidget(selectedSymbol);
  }, []);

  const selectedCoin = popularCoins.find(coin => coin.symbol === selectedSymbol);

  return (
    <div className="space-y-4">
      {/* Coin Selection */}
      <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Advanced Chart</CardTitle>
            </div>
            {selectedCoin && (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                  {selectedCoin.name}
                </Badge>
                <span className="font-semibold">{selectedCoin.price}</span>
                <span className={`flex items-center gap-1 text-sm ${
                  selectedCoin.change.startsWith('+') ? 'text-success' : 'text-danger'
                }`}>
                  {selectedCoin.change.startsWith('+') ? 
                    <TrendingUp className="h-3 w-3" /> : 
                    <TrendingDown className="h-3 w-3" />
                  }
                  {selectedCoin.change}
                </span>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-wrap gap-2 mb-4">
            {popularCoins.map((coin) => (
              <Button
                key={coin.symbol}
                variant={selectedSymbol === coin.symbol ? "default" : "outline"}
                size="sm"
                onClick={() => handleSymbolChange(coin.symbol)}
                className="transition-all duration-200"
              >
                {coin.name}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* TradingView Chart */}
      <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
        <CardContent className="p-0">
          <div className="relative h-[400px] w-full">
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
              className="h-full w-full"
              style={{ minHeight: "400px" }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};