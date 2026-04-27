import { useMemo } from 'react';
import WidgetFrame from './WidgetFrame';
import { sampleSymbols, useQuotes } from '../../lib/marketData';

interface Props {
  onClose?: () => void;
  onPick: (symbol: string) => void;
}

export default function StockTickerWidget({ onClose, onPick }: Props) {
  const symbols = useMemo(() => sampleSymbols.slice(0, 16).map((s) => s.symbol), []);
  const quotes = useQuotes(symbols);

  return (
    <WidgetFrame title="Markets" subtitle="Live · indices, equities, crypto, FX" onClose={onClose}>
      <ul className="h-full divide-y divide-white/5 overflow-y-auto">
        {quotes.map((q) => {
          const up = q.changePct >= 0;
          return (
            <li key={q.symbol}>
              <button
                onClick={() => onPick(q.symbol)}
                className="flex w-full items-center justify-between px-4 py-2.5 text-left transition hover:bg-white/5"
              >
                <div className="min-w-0">
                  <div className="font-mono text-sm">{q.symbol}</div>
                  <div className="truncate text-[11px] text-slate-500">{q.name}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-sm">${q.price.toFixed(2)}</div>
                  <div className={`text-[11px] font-mono ${up ? 'text-bull' : 'text-bear'}`}>
                    {up ? '▲' : '▼'} {Math.abs(q.changePct).toFixed(2)}%
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </WidgetFrame>
  );
}
