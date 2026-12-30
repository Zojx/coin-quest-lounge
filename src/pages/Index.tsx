import { useState } from "react";
import { Header } from "@/components/Header";
import { FeedbackDialog, FeedbackFloatingButton } from "@/components/FeedbackDialog";
import { PortfolioOverview } from "@/components/PortfolioOverview";
import { MarketData } from "@/components/MarketData";
import { TradingInterface } from "@/components/TradingInterface";
import { TransactionHistory } from "@/components/TransactionHistory";
import { TradingViewChart } from "@/components/TradingViewChart";
import { AIAnalysis } from "@/components/AIAnalysis";
import { TechnicalIndicators } from "@/components/TechnicalIndicators";
import { OpenPositions } from "@/components/OpenPositions";

const Index = () => {
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header onOpenFeedback={() => setFeedbackOpen(true)} />

      <main className="container mx-auto px-6 py-8 pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.5rem))]">
        <div id="portfolio">
          <PortfolioOverview />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="markets">
          <div className="lg:col-span-2">
            <MarketData />
          </div>

          <div id="trade">
            <TradingInterface />
          </div>
        </div>

        <OpenPositions />

        <div className="mt-2">
          <TradingViewChart />
        </div>

        <div className="mt-8" id="analytics">
          <TechnicalIndicators />
        </div>

        <div className="mt-8">
          <AIAnalysis />
        </div>

        <div className="mt-8">
          <TransactionHistory />
        </div>
      </main>

      {!feedbackOpen && <FeedbackFloatingButton onClick={() => setFeedbackOpen(true)} />}
      <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
    </div>
  );
};

export default Index;
