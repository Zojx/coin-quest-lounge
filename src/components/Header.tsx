import { Bell, Settings, User, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { FeedbackHeaderButton } from "@/components/FeedbackDialog";
import { useTrading } from "@/hooks/useTrading";
import { sourceLabel } from "@/lib/market/client";
import { formatTimestamp } from "@/lib/format";

export const Header = ({ onOpenFeedback }: { onOpenFeedback: () => void }) => {
  const { marketSource, marketStale, lastUpdated, marketError } = useTrading();

  return (
    <header className="safe-area-header border-b border-border bg-card/50 backdrop-blur-sm sticky z-50">
      <div className="container mx-auto px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-success">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <h1 className="truncate text-base font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent sm:text-xl">
              CryptoTrade Pro
            </h1>
          </div>

          <nav className="hidden md:flex items-center space-x-8">
            <a href="#trade" className="text-foreground hover:text-primary transition-colors">
              Trade
            </a>
            <a href="#markets" className="text-muted-foreground hover:text-foreground transition-colors">
              Markets
            </a>
            <a href="#portfolio" className="text-muted-foreground hover:text-foreground transition-colors">
              Portfolio
            </a>
            <a href="#analytics" className="text-muted-foreground hover:text-foreground transition-colors">
              Analytics
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            <Badge
              variant="outline"
              className={
                marketError && !marketSource
                  ? "bg-danger/10 text-danger border-danger/20"
                  : marketStale
                    ? "bg-warning/10 text-warning border-warning/20"
                    : "bg-success/10 text-success border-success/20"
              }
            >
              {marketSource ? sourceLabel(marketSource, marketStale) : marketError ? "Market offline" : "Connecting..."}
            </Badge>
            {lastUpdated && (
              <span className="hidden lg:inline text-xs text-muted-foreground">
                Updated {formatTimestamp(lastUpdated)}
              </span>
            )}
            <FeedbackHeaderButton onClick={onOpenFeedback} />
            <Button variant="ghost" size="icon" className="hidden sm:inline-flex">
              <Bell className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="hidden sm:inline-flex">
              <Settings className="h-4 w-4" />
            </Button>
            <Avatar className="hidden h-8 w-8 sm:flex">
              <AvatarImage src="/placeholder-avatar.jpg" />
              <AvatarFallback>
                <User className="h-4 w-4" />
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </div>
    </header>
  );
};
