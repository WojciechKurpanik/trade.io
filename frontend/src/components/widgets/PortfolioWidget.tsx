import { useEffect } from 'react';
import WidgetFrame from './WidgetFrame';
import { usePortfolio, pnlOf, pnlPctOf } from '../../lib/portfolio';
import { useAuth } from '../../lib/auth';
import { mockQuote } from '../../lib/marketData';

export default function PortfolioWidget({ onClose }: { onClose?: () => void }) {
  const positions = usePortfolio((s) => s.positions);
  const close = usePortfolio((s) => s.close);
  const mark = usePortfolio((s) => s.markToMarket);
  const updateUser = useAuth((s) => s.updateUser);
  const user = useAuth((s) => s.user);

  // Tick-style mark-to-market every 3s using mocked quotes. When the backend
  // is in place, replace with a streaming hook.
  useEffect(() => {
    const interval = setInterval(() => {
      const symbols = [...new Set(positions.map((p) => p.symbol))];
      const quotes: Record<string, number> = {};
      for (const s of symbols) quotes[s] = mockQuote(s).price;
      mark(quotes);
    }, 3000);
    return () => clearInterval(interval);
  }, [positions, mark]);

  function closeAt(id: string, price: number) {
    if (!user) return;
    const realized = close(id, price);
    updateUser({ balance: user.balance + realized });
  }

  const totalPnl = positions.reduce((s, p) => s + pnlOf(p), 0);

  return (
    <WidgetFrame
      title="Portfolio"
      subtitle={`${positions.length} open · P/L $${totalPnl.toFixed(2)}`}
      onClose={onClose}
    >
      {positions.length === 0 ? (
        <div className="flex h-full items-center justify-center px-4 text-center text-sm text-slate-500">
          No open positions yet. Place a trade from the chart.
        </div>
      ) : (
        <ul className="divide-y divide-white/5 overflow-y-auto">
          {positions.map((p) => {
            const pnl = pnlOf(p);
            const pct = pnlPctOf(p);
            const up = pnl >= 0;
            return (
              <li key={p.id} className="px-4 py-3 text-sm">
                <div className="flex items-center justify-between">
                  <div className="font-mono">
                    <span className="font-semibold">{p.symbol}</span>
                    <span
                      className={`ml-2 rounded px-1.5 py-0.5 text-[10px] uppercase ${
                        p.side === 'long' ? 'bg-bull/15 text-bull' : 'bg-bear/15 text-bear'
                      }`}
                    >
                      {p.side} · {p.qty}
                    </span>
                  </div>
                  <button
                    onClick={() => closeAt(p.id, p.current)}
                    className="rounded border border-white/10 px-2 py-0.5 text-xs text-slate-300 hover:bg-white/10"
                  >
                    Close
                  </button>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
                  <Cell label="Entry" value={`$${p.entry.toFixed(2)}`} />
                  <Cell label="Mark" value={`$${p.current.toFixed(2)}`} />
                  <Cell
                    label="P/L"
                    value={`${up ? '+' : ''}${pnl.toFixed(2)} (${pct.toFixed(2)}%)`}
                    className={up ? 'text-bull' : 'text-bear'}
                  />
                </div>
                {(p.stopLoss !== undefined || p.takeProfit !== undefined) && (
                  <div className="mt-1 flex gap-3 text-[10px] text-slate-500">
                    {p.stopLoss !== undefined && <span>SL ${p.stopLoss.toFixed(2)}</span>}
                    {p.takeProfit !== undefined && <span>TP ${p.takeProfit.toFixed(2)}</span>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </WidgetFrame>
  );
}

function Cell({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  return (
    <div>
      <div className="text-[9px] uppercase tracking-widest text-slate-500">{label}</div>
      <div className={className}>{value}</div>
    </div>
  );
}
