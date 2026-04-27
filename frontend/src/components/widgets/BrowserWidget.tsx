import { useMemo, useState } from 'react';
import WidgetFrame from './WidgetFrame';
import { sampleSymbols } from '../../lib/marketData';

interface Props {
  onPick: (symbol: string) => void;
  onClose?: () => void;
}

export default function BrowserWidget({ onPick, onClose }: Props) {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return sampleSymbols;
    return sampleSymbols.filter(
      (s) => s.symbol.toLowerCase().includes(needle) || s.name.toLowerCase().includes(needle),
    );
  }, [q]);

  return (
    <WidgetFrame title="Browser" subtitle="Search instruments" onClose={onClose}>
      <div className="flex h-full flex-col">
        <div className="border-b border-white/5 p-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search ticker or name…"
            className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-sm placeholder-slate-500 focus:border-nebula-cyan focus:outline-none"
          />
        </div>
        <ul className="flex-1 divide-y divide-white/5 overflow-y-auto">
          {filtered.map((s) => (
            <li key={s.symbol}>
              <button
                onClick={() => onPick(s.symbol)}
                className="flex w-full items-center justify-between px-4 py-2 text-left transition hover:bg-white/5"
              >
                <span className="font-mono text-sm">{s.symbol}</span>
                <span className="truncate text-xs text-slate-400">{s.name}</span>
              </button>
            </li>
          ))}
          {filtered.length === 0 && (
            <li className="px-4 py-3 text-center text-sm text-slate-500">No matches.</li>
          )}
        </ul>
      </div>
    </WidgetFrame>
  );
}
