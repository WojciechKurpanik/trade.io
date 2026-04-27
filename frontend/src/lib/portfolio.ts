import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Order } from '../components/chart/OrderPanel';

export interface Position {
  id: string;
  symbol: string;
  side: 'long' | 'short';
  qty: number;
  entry: number;
  current: number;
  stopLoss?: number;
  takeProfit?: number;
  openedAt: number;
}

interface PortfolioState {
  positions: Position[];
  open: (o: Order, fillPrice: number) => void;
  close: (id: string, exitPrice: number) => number; // returns realized PnL
  markToMarket: (quotes: Record<string, number>) => void;
}

export const usePortfolio = create<PortfolioState>()(
  persist(
    (set, get) => ({
      positions: [],
      open: (o, fillPrice) => {
        const p: Position = {
          id: 'p_' + Math.random().toString(36).slice(2, 10),
          symbol: o.symbol,
          side: o.side === 'buy' ? 'long' : 'short',
          qty: o.qty,
          entry: fillPrice,
          current: fillPrice,
          stopLoss: o.stopLoss,
          takeProfit: o.takeProfit,
          openedAt: Date.now(),
        };
        set({ positions: [...get().positions, p] });
      },
      close: (id, exitPrice) => {
        const pos = get().positions.find((p) => p.id === id);
        if (!pos) return 0;
        const pnl = pnlOf(pos, exitPrice);
        set({ positions: get().positions.filter((p) => p.id !== id) });
        return pnl;
      },
      markToMarket: (quotes) => {
        set({
          positions: get().positions.map((p) => ({
            ...p,
            current: quotes[p.symbol] ?? p.current,
          })),
        });
      },
    }),
    { name: 'tradeio.portfolio' },
  ),
);

export function pnlOf(p: Position, price = p.current) {
  const sign = p.side === 'long' ? 1 : -1;
  return (price - p.entry) * p.qty * sign;
}

export function pnlPctOf(p: Position, price = p.current) {
  if (p.entry === 0) return 0;
  const sign = p.side === 'long' ? 1 : -1;
  return ((price - p.entry) / p.entry) * 100 * sign;
}
