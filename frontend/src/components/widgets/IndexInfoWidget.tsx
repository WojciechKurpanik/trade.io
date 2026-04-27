import { useMemo } from 'react';
import WidgetFrame from './WidgetFrame';
import { useCandles, useQuote } from '../../lib/marketData';
import OrderPanel, { Order } from '../chart/OrderPanel';
import { usePortfolio } from '../../lib/portfolio';
import { useAuth } from '../../lib/auth';

interface Props {
  symbol: string;
  onClose?: () => void;
}

export default function IndexInfoWidget({ symbol, onClose }: Props) {
  const quote = useQuote(symbol);
  const { candles } = useCandles(symbol, '1d', '1mo');
  const open = usePortfolio((s) => s.open);
  const updateUser = useAuth((s) => s.updateUser);
  const user = useAuth((s) => s.user);

  const { high30, low30, vol } = useMemo(() => {
    if (candles.length === 0) return { high30: 0, low30: 0, vol: 0 };
    return {
      high30: Math.max(...candles.map((c) => c.high)),
      low30: Math.min(...candles.map((c) => c.low)),
      vol: candles.reduce((acc, c) => acc + Math.abs(c.high - c.low), 0) / candles.length,
    };
  }, [candles]);

  function placeOrder(o: Order) {
    if (!user) return;
    open(o, quote.price);
    if (o.side === 'buy') updateUser({ balance: user.balance - o.qty * quote.price });
  }

  const up = quote.changePct >= 0;

  return (
    <WidgetFrame title={symbol} subtitle={quote.name} onClose={onClose}>
      <div className="grid h-full grid-cols-[minmax(0,1fr)_220px]">
        <div className="space-y-3 p-4">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-3xl">${quote.price.toFixed(2)}</span>
            <span className={`font-mono text-sm ${up ? 'text-bull' : 'text-bear'}`}>
              {up ? '▲' : '▼'} {Math.abs(quote.changePct).toFixed(2)}%
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-[11px]">
            <Stat label="30D high" value={`$${high30.toFixed(2)}`} />
            <Stat label="30D low" value={`$${low30.toFixed(2)}`} />
            <Stat label="Avg range" value={`$${vol.toFixed(2)}`} />
          </div>
          <div className="rounded-lg border border-white/5 bg-white/[0.02] p-3 text-xs leading-relaxed text-slate-400">
            Live price from Yahoo Finance via the trade.io backend. 30-day high/low
            and average daily range are computed from the last month of candles.
          </div>
        </div>
        <OrderPanel symbol={symbol} price={quote.price} onSubmit={placeOrder} />
      </div>
    </WidgetFrame>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-white/5 bg-white/[0.03] p-2">
      <div className="text-[9px] uppercase tracking-widest text-slate-500">{label}</div>
      <div className="mt-0.5 font-mono">{value}</div>
    </div>
  );
}
