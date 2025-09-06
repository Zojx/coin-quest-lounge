import { useState } from "react";
import { Header } from "@/components/Header";
import { PortfolioOverview } from "@/components/PortfolioOverview";
import { MarketData } from "@/components/MarketData";
import { TradingInterface } from "@/components/TradingInterface";
import { TransactionHistory } from "@/components/TransactionHistory";
import { TechnicalIndicators } from "@/components/TechnicalIndicators";
import { TradingViewChart } from "@/components/TradingViewChart";
import { AIAnalysis } from "@/components/AIAnalysis";

const Index = () => {
  const [selectedCoin, setSelectedCoin] = useState("BTCUSDT");
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-6 py-8">
        {/* Portfolio Overview */}
        <PortfolioOverview />
        
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Market Data - Takes 2 columns on large screens */}
          <div className="lg:col-span-2">
            <MarketData 
              onCoinSelect={setSelectedCoin} 
              selectedCoin={selectedCoin}
            />
          </div>
          
          {/* Trading Interface - Takes 1 column */}
          <div>
            <TradingInterface />
          </div>
        </div>

        {/* TradingView Chart - Full width */}
        <div className="mt-8">
          <TradingViewChart 
            symbol={selectedCoin}
            onSymbolChange={setSelectedCoin}
          />
        </div>
        
        {/* AI Analysis - Full width */}
        <div className="mt-8">
          <AIAnalysis 
            selectedCoin={selectedCoin}
          />
        </div>
        
        {/* Technical Indicators - Full width */}
        <div className="mt-8">
          <TechnicalIndicators />
        </div>
        
        {/* Transaction History - Full width */}
        <div className="mt-8">
          <TransactionHistory />
        </div>
      </main>
    </div>
  );
};

export default Index;
