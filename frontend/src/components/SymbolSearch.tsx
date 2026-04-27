import { useEffect, useMemo, useRef, useState } from 'react';
import { sampleSymbols } from '../lib/marketData';

interface Props {
  onPick: (symbol: string) => void;
  className?: string;
  placeholder?: string;
}

/**
 * Single search bar that resolves a query like "apple" or "btc" to a Yahoo
 * Finance ticker. Suggestions show ticker + full company name. Pressing Enter
 * picks the top result; clicking a suggestion picks that one.
 */
export default function SymbolSearch({ onPick, className = '', placeholder = 'Search Apple, Tesla, BTC, EUR/USD…' }: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    const scored = sampleSymbols
      .map((s) => {
        const sym = s.symbol.toLowerCase();
        const name = s.name.toLowerCase();
        let score = 0;
        if (sym === needle) score = 1000;
        else if (sym.startsWith(needle)) score = 500;
        else if (name.startsWith(needle)) score = 400;
        else if (sym.includes(needle)) score = 200;
        else if (name.includes(needle)) score = 100;
        return { ...s, score };
      })
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
    return scored;
  }, [query]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  function commit(symbol: string) {
    onPick(symbol);
    setQuery('');
    setOpen(false);
    setHighlight(0);
  }

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setHighlight((h) => Math.min(h + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[highlight]) commit(results[highlight].symbol);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 backdrop-blur-md transition focus-within:border-nebula-cyan/60 focus-within:bg-white/[0.09]">
        <span aria-hidden className="text-slate-400">🔍</span>
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setHighlight(0);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          placeholder={placeholder}
          className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          aria-label="Symbol search"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="rounded-full px-1 text-slate-400 hover:text-white"
          >
            ×
          </button>
        )}
      </div>

      {open && results.length > 0 && (
        <ul
          className="absolute left-0 right-0 top-full z-40 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-white/10 bg-sky-950/85 shadow-2xl shadow-sky-950/60 backdrop-blur-xl"
        >
          {results.map((r, i) => (
            <li key={r.symbol}>
              <button
                onMouseEnter={() => setHighlight(i)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  commit(r.symbol);
                }}
                className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition ${
                  i === highlight ? 'bg-white/10' : 'hover:bg-white/5'
                }`}
              >
                <span className="font-mono text-nebula-cyan">{r.symbol}</span>
                <span className="truncate text-xs text-slate-300">{r.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
