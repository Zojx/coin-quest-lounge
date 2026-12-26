import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  ComposedChart,
  Area,
} from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { TrendingUp, TrendingDown, Activity, BarChart3 } from "lucide-react";
import { useTrading } from "@/hooks/useTrading";
import { getPair } from "@/lib/symbols";
import { formatPrice } from "@/lib/format";

function formatChartTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
  });
}

export const TechnicalIndicators = () => {
  const { selectedSymbol, candles, indicators, indicatorSeries, isKlineLoading, klineError } = useTrading();
  const pair = getPair(selectedSymbol);

  const chartData = candles.map((candle, index) => ({
    time: formatChartTime(candle.openTime),
    price: candle.close,
    volume: candle.volume,
    sma20: indicatorSeries?.sma20[index] ?? null,
    sma50: indicatorSeries?.sma50[index] ?? null,
    ema12: indicatorSeries?.ema12[index] ?? null,
    ema26: indicatorSeries?.ema26[index] ?? null,
    rsi: indicatorSeries?.rsi14[index] ?? null,
    macd: indicatorSeries?.macd.macd[index] ?? null,
    signal: indicatorSeries?.macd.signal[index] ?? null,
    histogram: indicatorSeries?.macd.histogram[index] ?? null,
    bbUpper: indicatorSeries?.bands.upper[index] ?? null,
    bbMiddle: indicatorSeries?.bands.middle[index] ?? null,
    bbLower: indicatorSeries?.bands.lower[index] ?? null,
  }));

  const currentRSI = indicators.rsi;
  const rsiStatus =
    currentRSI === null
      ? { status: "Waiting", color: "text-muted-foreground", bg: "bg-muted/50" }
      : currentRSI > 70
        ? { status: "Overbought", color: "text-danger", bg: "bg-danger/10" }
        : currentRSI < 30
          ? { status: "Oversold", color: "text-success", bg: "bg-success/10" }
          : { status: "Neutral", color: "text-muted-foreground", bg: "bg-muted/50" };

  const macdTrend =
    indicators.macd !== null && indicators.macdSignal !== null
      ? indicators.macd >= indicators.macdSignal
        ? "bullish"
        : "bearish"
      : "neutral";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold">Technical Indicators</h2>
        </div>
        <Badge variant="outline">{pair.base}/USDT · 1h candles</Badge>
      </div>

      {klineError && candles.length === 0 && <p className="text-sm text-danger">{klineError}</p>}
      {isKlineLoading && candles.length === 0 && (
        <p className="text-sm text-muted-foreground">Loading live candles and computing indicators...</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">RSI (14)</span>
              <Badge variant="outline" className={`${rsiStatus.bg} ${rsiStatus.color} border-0`}>
                {rsiStatus.status}
              </Badge>
            </div>
            <div className="text-2xl font-bold mb-2">{currentRSI !== null ? currentRSI.toFixed(1) : "—"}</div>
            <Progress value={currentRSI ?? 0} className="h-2" />
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">MACD</span>
              <div className="flex items-center gap-1">
                {macdTrend === "bullish" ? (
                  <TrendingUp className="h-4 w-4 text-success" />
                ) : macdTrend === "bearish" ? (
                  <TrendingDown className="h-4 w-4 text-danger" />
                ) : null}
                <span
                  className={`text-sm ${
                    macdTrend === "bullish"
                      ? "text-success"
                      : macdTrend === "bearish"
                        ? "text-danger"
                        : "text-muted-foreground"
                  }`}
                >
                  {macdTrend}
                </span>
              </div>
            </div>
            <div className="text-2xl font-bold">
              {indicators.macd !== null ? indicators.macd.toFixed(2) : "—"}
            </div>
            <div className="text-xs text-muted-foreground">
              Signal: {indicators.macdSignal !== null ? indicators.macdSignal.toFixed(2) : "—"}
            </div>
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
                <span className="text-muted-foreground">SMA20:</span>
                <span className="font-medium">{indicators.sma20 !== null ? formatPrice(indicators.sma20) : "—"}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">SMA50:</span>
                <span className="font-medium">{indicators.sma50 !== null ? formatPrice(indicators.sma50) : "—"}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">EMA12/26:</span>
                <span className="font-medium">
                  {indicators.ema12 !== null && indicators.ema26 !== null
                    ? `${formatPrice(indicators.ema12)} / ${formatPrice(indicators.ema26)}`
                    : "—"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">Bollinger Bands</span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Upper:</span>
                <span className="font-medium">
                  {indicators.bollingerUpper !== null ? formatPrice(indicators.bollingerUpper) : "—"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Middle:</span>
                <span className="font-medium">
                  {indicators.bollingerMiddle !== null ? formatPrice(indicators.bollingerMiddle) : "—"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Lower:</span>
                <span className="font-medium">
                  {indicators.bollingerLower !== null ? formatPrice(indicators.bollingerLower) : "—"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="price" className="w-full">
        <TabsList className="grid w-full grid-cols-5 bg-muted/50">
          <TabsTrigger value="price" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Price & MA
          </TabsTrigger>
          <TabsTrigger value="rsi" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            RSI
          </TabsTrigger>
          <TabsTrigger value="macd" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            MACD
          </TabsTrigger>
          <TabsTrigger value="bands" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Bands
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
              <ChartContainer
                config={{
                  price: { label: "Price", color: "hsl(var(--primary))" },
                  sma20: { label: "SMA20", color: "hsl(var(--success))" },
                  sma50: { label: "SMA50", color: "hsl(var(--warning))" },
                  ema12: { label: "EMA12", color: "hsl(var(--primary))" },
                }}
                className="h-[300px] aspect-auto"
              >
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" minTickGap={24} />
                  <YAxis stroke="hsl(var(--muted-foreground))" domain={["auto", "auto"]} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="price" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="sma20" stroke="hsl(var(--success))" strokeWidth={1} strokeDasharray="5 5" dot={false} />
                  <Line type="monotone" dataKey="sma50" stroke="hsl(var(--warning))" strokeWidth={1} strokeDasharray="5 5" dot={false} />
                  <Line type="monotone" dataKey="ema12" stroke="hsl(var(--primary))" strokeWidth={1} dot={false} />
                </LineChart>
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
              <ChartContainer config={{ rsi: { label: "RSI", color: "hsl(var(--primary))" } }} className="h-[300px] aspect-auto">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" minTickGap={24} />
                  <YAxis domain={[0, 100]} stroke="hsl(var(--muted-foreground))" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="rsi" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                </LineChart>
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
              <ChartContainer
                config={{
                  macd: { label: "MACD", color: "hsl(var(--primary))" },
                  signal: { label: "Signal", color: "hsl(var(--warning))" },
                  histogram: { label: "Histogram", color: "hsl(var(--success))" },
                }}
                className="h-[300px] aspect-auto"
              >
                <ComposedChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" minTickGap={24} />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="histogram" fill="hsl(var(--success))" opacity={0.6} />
                  <Line type="monotone" dataKey="macd" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="signal" stroke="hsl(var(--warning))" strokeWidth={2} dot={false} />
                </ComposedChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bands" className="mt-4">
          <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Bollinger Bands (20, 2)</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  price: { label: "Price", color: "hsl(var(--primary))" },
                  bbUpper: { label: "Upper", color: "hsl(var(--danger))" },
                  bbLower: { label: "Lower", color: "hsl(var(--success))" },
                }}
                className="h-[300px] aspect-auto"
              >
                <ComposedChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" minTickGap={24} />
                  <YAxis stroke="hsl(var(--muted-foreground))" domain={["auto", "auto"]} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area type="monotone" dataKey="bbUpper" stroke="hsl(var(--danger))" fill="hsl(var(--danger) / 0.08)" />
                  <Area type="monotone" dataKey="bbLower" stroke="hsl(var(--success))" fill="hsl(var(--success) / 0.08)" />
                  <Line type="monotone" dataKey="bbMiddle" stroke="hsl(var(--warning))" strokeDasharray="4 4" dot={false} />
                  <Line type="monotone" dataKey="price" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                </ComposedChart>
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
              <ChartContainer
                config={{ volume: { label: "Volume", color: "hsl(var(--primary))" } }}
                className="h-[300px] aspect-auto"
              >
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" minTickGap={24} />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="volume" fill="hsl(var(--primary))" opacity={0.8} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
