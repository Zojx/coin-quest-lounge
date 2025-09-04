import { useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const TradingInterface = () => {
  const [amount, setAmount] = useState("");
  const [price, setPrice] = useState("");
  const [orderType, setOrderType] = useState("market");

  return (
    <Card className="bg-gradient-to-br from-card to-secondary/30 border-border/50">
      <CardHeader>
        <CardTitle className="text-foreground">Trade BTC/USDT</CardTitle>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-foreground font-bold">$67,234.56</span>
          <span className="text-success flex items-center gap-1">
            <TrendingUp className="h-3 w-3" />
            +2.21%
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="buy" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="buy" className="data-[state=active]:bg-success/20 data-[state=active]:text-success">
              Buy
            </TabsTrigger>
            <TabsTrigger value="sell" className="data-[state=active]:bg-danger/20 data-[state=active]:text-danger">
              Sell
            </TabsTrigger>
          </TabsList>

          <TabsContent value="buy" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="orderType">Order Type</Label>
              <Select value={orderType} onValueChange={setOrderType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="market">Market Order</SelectItem>
                  <SelectItem value="limit">Limit Order</SelectItem>
                  <SelectItem value="stop">Stop Order</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {orderType === "limit" && (
              <div className="space-y-2">
                <Label htmlFor="price">Price (USDT)</Label>
                <Input
                  id="price"
                  placeholder="67,234.56"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="amount">Amount (BTC)</Label>
              <Input
                id="amount"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="flex gap-2 text-xs">
              <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setAmount("0.25")}>
                25%
              </Button>
              <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setAmount("0.50")}>
                50%
              </Button>
              <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setAmount("0.75")}>
                75%
              </Button>
              <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setAmount("1.00")}>
                100%
              </Button>
            </div>

            <div className="p-3 bg-secondary/50 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total:</span>
                <span className="text-foreground font-medium">
                  {amount && price ? `$${(parseFloat(amount) * parseFloat(price.replace(/,/g, ''))).toLocaleString()}` : '$0.00'}
                </span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span className="text-muted-foreground">Fee (0.1%):</span>
                <span className="text-foreground">$6.72</span>
              </div>
            </div>

            <Button className="w-full bg-gradient-to-r from-success to-success/80 hover:from-success/90 hover:to-success/70 text-white">
              Buy BTC
            </Button>
          </TabsContent>

          <TabsContent value="sell" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sellOrderType">Order Type</Label>
              <Select defaultValue="market">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="market">Market Order</SelectItem>
                  <SelectItem value="limit">Limit Order</SelectItem>
                  <SelectItem value="stop">Stop Order</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sellAmount">Amount (BTC)</Label>
              <Input
                id="sellAmount"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="flex gap-2 text-xs">
              <Button variant="ghost" size="sm" className="text-muted-foreground">25%</Button>
              <Button variant="ghost" size="sm" className="text-muted-foreground">50%</Button>
              <Button variant="ghost" size="sm" className="text-muted-foreground">75%</Button>
              <Button variant="ghost" size="sm" className="text-muted-foreground">100%</Button>
            </div>

            <Button className="w-full bg-gradient-to-r from-danger to-danger/80 hover:from-danger/90 hover:to-danger/70 text-white">
              Sell BTC
            </Button>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};