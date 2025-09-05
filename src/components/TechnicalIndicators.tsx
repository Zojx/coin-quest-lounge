import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { TrendingUp, TrendingDown, Activity, BarChart3 } from "lucide-react";

export const TechnicalIndicators = () => {
  // Mock price data for charts
  const priceData = [
    { time: "09:00", price: 43250, ma20: 43180, ma50: 43100, volume: 125 },
    { time: "09:30", price: 43380, ma20: 43200, ma50: 43110, volume: 189 },
    { time: "10:00", price: 43420, ma20: 43220, ma50: 43120, volume: 234 },
    { time: "10:30", price: 43650, ma20: 43250, ma50: 43140, volume: 287 },
    { time: "11:00", price: 43580, ma20: 43280, ma50: 43160, volume: 156 },
    { time: "11:30", price: 43720, ma20: 43310, ma50: 43180, volume: 198 },
    { time: "12:00", price: 43890, ma20: 43340, ma50: 43200, volume: 267 }
  ];

  const rsiData = [
    { time: "09:00", rsi: 65 },
    { time: "09:30", rsi: 72 },
    { time: "10:00", rsi: 68 },
    { time: "10:30", rsi: 78 },
    { time: "11:00", rsi: 74 },
    { time: "11:30", rsi: 82 },
    { time: "12:00", rsi: 76 }
  ];

  const macdData = [
    { time: "09:00", macd: 12, signal: 8, histogram: 4 },
    { time: "09:30", macd: 18, signal: 12, histogram: 6 },
    { time: "10:00", macd: 15, signal: 14, histogram: 1 },
    { time: "10:30", macd: 22, signal: 16, histogram: 6 },
    { time: "11:00", macd: 19, signal: 18, histogram: 1 },
    { time: "11:30", macd: 25, signal: 20, histogram: 5 },
    { time: "12:00", macd: 23, signal: 22, histogram: 1 }
  ];

  const currentRSI = 76;
  const currentMACD = { macd: 23, signal: 22, trend: "bullish" };

  const getIndicatorStatus = (value: number, type: "rsi" | "macd") => {
    if (type === "rsi") {
      if (value > 70) return { status: "Overbought", color: "text-danger", bg: "bg-danger/10" };
      if (value < 30) return { status: "Oversold", color: "text-success", bg: "bg-success/10" };
      return { status: "Neutral", color: "text-muted-foreground", bg: "bg-muted/50" };
    }
    return { status: "Neutral", color: "text-muted-foreground", bg: "bg-muted/50" };
  };

  const rsiStatus = getIndicatorStatus(currentRSI, "rsi");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-semibold">Technical Indicators</h2>
      </div>

      {/* Quick Indicators Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">RSI (14)</span>
              <Badge variant="outline" className={`${rsiStatus.bg} ${rsiStatus.color} border-0`}>
                {rsiStatus.status}
              </Badge>
            </div>
            <div className="text-2xl font-bold mb-2">{currentRSI}</div>
            <Progress value={currentRSI} className="h-2" />
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">MACD</span>
              <div className="flex items-center gap-1">
                {currentMACD.trend === "bullish" ? (
                  <TrendingUp className="h-4 w-4 text-success" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-danger" />
                )}
                <span className={`text-sm ${currentMACD.trend === "bullish" ? "text-success" : "text-danger"}`}>
                  {currentMACD.trend}
                </span>
              </div>
            </div>
            <div className="text-2xl font-bold">{currentMACD.macd}</div>
            <div className="text-xs text-muted-foreground">Signal: {currentMACD.signal}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">Moving Averages</span>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">MA20:</span>
                <span className="font-medium">$43,340</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">MA50:</span>
                <span className="font-medium">$43,200</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Charts */}
      <Tabs defaultValue="price" className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-muted/50">
          <TabsTrigger value="price" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Price & MA
          </TabsTrigger>
          <TabsTrigger value="rsi" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            RSI
          </TabsTrigger>
          <TabsTrigger value="macd" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            MACD
          </TabsTrigger>
          <TabsTrigger value="volume" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Volume
          </TabsTrigger>
        </TabsList>

        <TabsContent value="price" className="mt-4">
          <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Price Action & Moving Averages</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{
                price: { label: "Price", color: "hsl(var(--primary))" },
                ma20: { label: "MA20", color: "hsl(var(--success))" },
                ma50: { label: "MA50", color: "hsl(var(--warning))" }
              }} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={priceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line type="monotone" dataKey="price" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="ma20" stroke="hsl(var(--success))" strokeWidth={1} strokeDasharray="5 5" dot={false} />
                    <Line type="monotone" dataKey="ma50" stroke="hsl(var(--warning))" strokeWidth={1} strokeDasharray="5 5" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rsi" className="mt-4">
          <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">RSI (Relative Strength Index)</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{
                rsi: { label: "RSI", color: "hsl(var(--primary))" }
              }} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={rsiData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" />
                    <YAxis domain={[0, 100]} stroke="hsl(var(--muted-foreground))" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line type="monotone" dataKey="rsi" stroke="hsl(var(--primary))" strokeWidth={2} />
                    {/* Overbought/Oversold lines */}
                    <Line type="monotone" dataKey={() => 70} stroke="hsl(var(--danger))" strokeWidth={1} strokeDasharray="5 5" dot={false} />
                    <Line type="monotone" dataKey={() => 30} stroke="hsl(var(--success))" strokeWidth={1} strokeDasharray="5 5" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="macd" className="mt-4">
          <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">MACD (Moving Average Convergence Divergence)</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{
                macd: { label: "MACD", color: "hsl(var(--primary))" },
                signal: { label: "Signal", color: "hsl(var(--warning))" },
                histogram: { label: "Histogram", color: "hsl(var(--success))" }
              }} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={macdData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line type="monotone" dataKey="macd" stroke="hsl(var(--primary))" strokeWidth={2} />
                    <Line type="monotone" dataKey="signal" stroke="hsl(var(--warning))" strokeWidth={2} />
                    <Bar dataKey="histogram" fill="hsl(var(--success))" opacity={0.6} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="volume" className="mt-4">
          <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Volume Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{
                volume: { label: "Volume", color: "hsl(var(--primary))" }
              }} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={priceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="volume" fill="hsl(var(--primary))" opacity={0.8} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};