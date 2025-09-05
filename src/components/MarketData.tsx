import { TrendingUp, TrendingDown, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface CryptoData {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  volume: number;
  marketCap: number;
}

interface MarketDataProps {
  onCoinSelect?: (symbol: string) => void;
  selectedCoin?: string;
}

export const MarketData = ({ onCoinSelect, selectedCoin }: MarketDataProps) => {
  const cryptoData: CryptoData[] = [
    {
      symbol: "BTC",
      name: "Bitcoin",
      price: 43892.50,
      change24h: 1.87,
      volume: 28.4,
      marketCap: 860.2
    },
    {
      symbol: "ETH",
      name: "Ethereum",
      price: 2634.80,
      change24h: 2.34,
      volume: 15.2,
      marketCap: 316.8
    },
    {
      symbol: "BNB",
      name: "BNB",
      price: 315.20,
      change24h: -0.45,
      volume: 1.8,
      marketCap: 47.1
    },
    {
      symbol: "SOL",
      name: "Solana",
      price: 98.45,
      change24h: 3.21,
      volume: 2.1,
      marketCap: 43.7
    },
    {
      symbol: "ADA",
      name: "Cardano",
      price: 0.485,
      change24h: 1.12,
      volume: 0.8,
      marketCap: 17.2
    },
    {
      symbol: "XRP",
      name: "XRP",
      price: 0.625,
      change24h: -1.89,
      volume: 1.5,
      marketCap: 34.1
    },
    {
      symbol: "DOGE",
      name: "Dogecoin",
      price: 0.082,
      change24h: 4.67,
      volume: 0.9,
      marketCap: 11.7
    },
    {
      symbol: "AVAX",
      name: "Avalanche",
      price: 36.84,
      change24h: -2.15,
      volume: 0.6,
      marketCap: 14.3
    }
  ];

  const handleCoinClick = (symbol: string) => {
    const tradingSymbol = `${symbol}USDT`;
    onCoinSelect?.(tradingSymbol);
  };

  const formatPrice = (price: number) => {
    if (price < 1) return `$${price.toFixed(4)}`;
    if (price < 100) return `$${price.toFixed(2)}`;
    return `$${price.toLocaleString()}`;
  };

  const formatVolume = (volume: number) => {
    return volume.toFixed(1);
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
          {cryptoData.map((crypto) => {
            const tradingSymbol = `${crypto.symbol}USDT`;
            const isSelected = selectedCoin === tradingSymbol;
            
            return (
              <div 
                key={crypto.symbol} 
                className={`flex items-center justify-between p-4 hover:bg-muted/50 rounded-lg transition-colors cursor-pointer ${
                  isSelected ? 'bg-primary/10 border border-primary/20' : 'bg-secondary/30'
                }`}
                onClick={() => handleCoinClick(crypto.symbol)}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    isSelected ? 'bg-primary text-primary-foreground' : 'bg-primary/20'
                  }`}>
                    <span className={`text-xs font-bold ${isSelected ? '' : 'text-primary'}`}>
                      {crypto.symbol.slice(0, 2)}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium">{crypto.name}</div>
                    <div className="text-sm text-muted-foreground">{crypto.symbol}</div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="font-semibold">{formatPrice(crypto.price)}</div>
                  <div className={`flex items-center gap-1 text-sm ${crypto.change24h >= 0 ? 'text-success' : 'text-danger'}`}>
                    {crypto.change24h >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    {crypto.change24h >= 0 ? '+' : ''}{crypto.change24h}%
                  </div>
                </div>
                
                <div className="text-right text-sm text-muted-foreground">
                  <div>Vol: {formatVolume(crypto.volume)}B</div>
                  <div>MCap: {formatVolume(crypto.marketCap)}B</div>
                </div>
                
                <Button variant="ghost" size="sm" className="ml-2">
                  <Star className="h-4 w-4" />
                </Button>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};