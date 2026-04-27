import { useEffect, useState } from 'react';
import WidgetFrame from './WidgetFrame';

interface NewsItem {
  id: string;
  source: string;
  headline: string;
  ago: string;
  symbols?: string[];
}

const seed: NewsItem[] = [
  { id: '1', source: 'Reuters',     headline: 'Tech leads pre-market gains as bond yields ease', ago: '2m', symbols: ['NDX', 'AAPL'] },
  { id: '2', source: 'Bloomberg',   headline: 'NVIDIA pops 3% on data-center upgrade cycle commentary', ago: '14m', symbols: ['NVDA'] },
  { id: '3', source: 'WSJ',         headline: 'Fed minutes: members split on pace of further cuts', ago: '38m' },
  { id: '4', source: 'CNBC',        headline: 'Bitcoin reclaims a key resistance after sweep of weekly lows', ago: '1h', symbols: ['BTCUSD'] },
  { id: '5', source: 'FT',          headline: 'European autos slide on tariff headlines; US futures muted', ago: '2h' },
  { id: '6', source: 'MarketWatch', headline: 'Energy basket rolls over as inventories surprise to the upside', ago: '3h' },
];

export default function NewsWidget({ onClose }: { onClose?: () => void }) {
  const [items, setItems] = useState(seed);

  // Simulated refresh — replaces server-side polling for now.
  useEffect(() => {
    const t = setInterval(() => {
      setItems((curr) => {
        const head = { ...curr[0], id: String(Date.now()), ago: 'now' };
        return [head, ...curr.slice(0, 5)];
      });
    }, 60_000);
    return () => clearInterval(t);
  }, []);

  return (
    <WidgetFrame title="News" subtitle="Auto-refreshing" onClose={onClose}>
      <ul className="h-full divide-y divide-white/5 overflow-y-auto">
        {items.map((n) => (
          <li key={n.id} className="px-4 py-3">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-slate-500">
              <span>{n.source}</span>
              <span>{n.ago}</span>
            </div>
            <div className="mt-1 text-sm leading-snug">{n.headline}</div>
            {n.symbols && (
              <div className="mt-1 flex flex-wrap gap-1">
                {n.symbols.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-nebula-cyan"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </WidgetFrame>
  );
}
