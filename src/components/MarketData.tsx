import { TrendingUp, TrendingDown, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface CryptoData {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  changePercent24h: number;
  volume24h: number;
  marketCap: number;
}

export const MarketData = () => {
  const cryptoData: CryptoData[] = [
    {
      symbol: "BTC",
      name: "Bitcoin",
      price: 67234.56,
      change24h: 1456.78,
      changePercent24h: 2.21,
      volume24h: 28450000000,
      marketCap: 1320000000000
    },
    {
      symbol: "ETH",
      name: "Ethereum",
      price: 3876.45,
      change24h: -89.23,
      changePercent24h: -2.25,
      volume24h: 15670000000,
      marketCap: 465000000000
    },
    {
      symbol: "SOL",
      name: "Solana",
      price: 198.76,
      change24h: 12.34,
      changePercent24h: 6.63,
      volume24h: 3450000000,
      marketCap: 94000000000
    },
    {
      symbol: "ADA",
      name: "Cardano",
      price: 0.4523,
      change24h: 0.0234,
      changePercent24h: 5.46,
      volume24h: 890000000,
      marketCap: 16000000000
    },
    {
      symbol: "DOT",
      name: "Polkadot",
      price: 6.78,
      change24h: -0.34,
      changePercent24h: -4.78,
      volume24h: 234000000,
      marketCap: 8900000000
    }
  ];

  const formatPrice = (price: number) => {
    if (price < 1) return `$${price.toFixed(4)}`;
    if (price < 100) return `$${price.toFixed(2)}`;
    return `$${price.toLocaleString()}`;
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1e9) return `$${(volume / 1e9).toFixed(1)}B`;
    if (volume >= 1e6) return `$${(volume / 1e6).toFixed(1)}M`;
    return `$${volume.toLocaleString()}`;
  };

  return (
    <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
      <CardHeader>
        <CardTitle className="text-foreground flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Market Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {cryptoData.map((crypto) => (
            <div
              key={crypto.symbol}
              className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-success flex items-center justify-center">
                  <span className="text-white font-bold text-sm">{crypto.symbol}</span>
                </div>
                <div>
                  <div className="font-semibold text-foreground">{crypto.name}</div>
                  <div className="text-sm text-muted-foreground">{crypto.symbol}</div>
                </div>
              </div>

              <div className="text-right">
                <div className="font-bold text-foreground">{formatPrice(crypto.price)}</div>
                <div className={`text-sm flex items-center gap-1 ${
                  crypto.changePercent24h >= 0 ? 'text-success' : 'text-danger'
                }`}>
                  {crypto.changePercent24h >= 0 ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {crypto.changePercent24h >= 0 ? '+' : ''}{crypto.changePercent24h.toFixed(2)}%
                </div>
              </div>

              <div className="text-right hidden md:block">
                <div className="text-sm text-muted-foreground">Volume</div>
                <div className="text-sm font-medium text-foreground">{formatVolume(crypto.volume24h)}</div>
              </div>

              <Button variant="ghost" size="icon" className="opacity-60 hover:opacity-100">
                <Star className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};