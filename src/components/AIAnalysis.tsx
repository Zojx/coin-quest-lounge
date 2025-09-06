import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Brain, TrendingUp, TrendingDown, AlertTriangle, Target } from "lucide-react";

interface AIAnalysisProps {
  selectedCoin?: string;
  marketData?: any;
}

interface AIInsight {
  type: 'bullish' | 'bearish' | 'neutral';
  confidence: number;
  prediction: string;
  timeframe: string;
  reasoning: string;
}

export const AIAnalysis = ({ selectedCoin = "BTCUSDT", marketData }: AIAnalysisProps) => {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [learningProgress, setLearningProgress] = useState(0);

  // Simulated AI learning and analysis
  useEffect(() => {
    setIsAnalyzing(true);
    setLearningProgress(0);

    // Simulate AI learning process
    const learningInterval = setInterval(() => {
      setLearningProgress(prev => {
        if (prev >= 100) {
          clearInterval(learningInterval);
          generateInsights();
          setIsAnalyzing(false);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    return () => clearInterval(learningInterval);
  }, [selectedCoin]);

  const generateInsights = () => {
    // Simulate AI analysis based on selected coin
    const coinName = selectedCoin?.replace('USDT', '') || 'BTC';
    
    const insights: AIInsight[] = [
      {
        type: 'bullish',
        confidence: Math.floor(Math.random() * 30) + 65,
        prediction: `${coinName} likely to reach $${(Math.random() * 10000 + 45000).toFixed(0)} within 7 days`,
        timeframe: 'Short-term (1-7 days)',
        reasoning: 'Strong support levels, increasing volume, positive RSI divergence detected'
      },
      {
        type: 'neutral',
        confidence: Math.floor(Math.random() * 25) + 60,
        prediction: `Consolidation phase expected around current levels`,
        timeframe: 'Medium-term (1-4 weeks)',
        reasoning: 'Mixed signals from technical indicators, awaiting breakout confirmation'
      }
    ];

    // Add bearish insight occasionally
    if (Math.random() > 0.6) {
      insights.push({
        type: 'bearish',
        confidence: Math.floor(Math.random() * 20) + 55,
        prediction: `Potential correction to $${(Math.random() * 5000 + 40000).toFixed(0)}`,
        timeframe: 'Short-term (3-10 days)',
        reasoning: 'Overbought conditions, resistance at key levels, decreasing momentum'
      });
    }

    setInsights(insights);
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'bullish': return <TrendingUp className="h-4 w-4 text-success" />;
      case 'bearish': return <TrendingDown className="h-4 w-4 text-danger" />;
      default: return <Target className="h-4 w-4 text-warning" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'bullish': return 'bg-success/10 border-success/20 text-success';
      case 'bearish': return 'bg-danger/10 border-danger/20 text-danger';
      default: return 'bg-warning/10 border-warning/20 text-warning';
    }
  };

  return (
    <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">AI Market Analysis</CardTitle>
          </div>
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
            Neural Learning
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isAnalyzing ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Brain className="h-4 w-4 animate-pulse text-primary" />
              Analyzing {selectedCoin?.replace('USDT', '')} patterns...
            </div>
            <Progress value={learningProgress} className="h-2" />
            <div className="text-xs text-muted-foreground">
              Processing market data, volume analysis, and historical patterns
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* AI Confidence Score */}
            <div className="bg-secondary/30 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">AI Confidence Score</span>
                <span className="text-lg font-bold text-primary">
                  {insights.length > 0 ? Math.max(...insights.map(i => i.confidence)) : 0}%
                </span>
              </div>
              <Progress 
                value={insights.length > 0 ? Math.max(...insights.map(i => i.confidence)) : 0} 
                className="h-2" 
              />
            </div>

            {/* AI Insights */}
            <div className="space-y-3">
              {insights.map((insight, index) => (
                <div key={index} className={`p-4 rounded-lg border ${getInsightColor(insight.type)}`}>
                  <div className="flex items-start gap-3">
                    {getInsightIcon(insight.type)}
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="text-xs">
                          {insight.timeframe}
                        </Badge>
                        <span className="text-xs font-medium">{insight.confidence}% confidence</span>
                      </div>
                      <p className="font-medium text-sm">{insight.prediction}</p>
                      <p className="text-xs opacity-80">{insight.reasoning}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* AI Learning Status */}
            <div className="bg-primary/5 border border-primary/10 rounded-lg p-3">
              <div className="flex items-center gap-2 text-sm">
                <AlertTriangle className="h-4 w-4 text-primary" />
                <span className="text-primary font-medium">AI Continuous Learning</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Neural network adapts to new market patterns in real-time. Analysis improves with more data.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};