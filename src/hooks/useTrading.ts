import { useContext } from "react";
import { TradingContext } from "@/context/trading-context";

export function useTrading() {
  const context = useContext(TradingContext);
  if (!context) {
    throw new Error("useTrading must be used within TradingProvider");
  }
  return context;
}
