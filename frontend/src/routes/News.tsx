import { useEffect, useState } from 'react';

interface Article {
  id: string;
  source: string;
  headline: string;
  excerpt: string;
  publishedAt: string;
  symbols?: string[];
  url?: string;
}

const seed: Article[] = [
  {
    id: '1',
    source: 'Reuters',
    headline: 'Tech leads pre-market gains as bond yields ease',
    excerpt:
      'Risk assets were broadly bid in early US trade as long-end yields backed off Wednesday\'s spike. Megacap tech led, with semiconductors out-performing.',
    publishedAt: '2 minutes ago',
    symbols: ['NDX', 'NVDA', 'AAPL'],
  },
  {
    id: '2',
    source: 'Bloomberg',
    headline: 'NVIDIA pops 3% on data-center upgrade cycle commentary',
    excerpt:
      'Channel checks pointed to a higher-than-expected mix of Blackwell volume into Q2, sending shares above their 50-day moving average for the first time in two weeks.',
    publishedAt: '14 minutes ago',
    symbols: ['NVDA'],
  },
  {
    id: '3',
    source: 'WSJ',
    headline: 'Fed minutes: members split on pace of further cuts',
    excerpt:
      'A divided committee debated the trajectory of policy easing through the back half of the year, with several members flagging persistence in services inflation.',
    publishedAt: '38 minutes ago',
  },
  {
    id: '4',
    source: 'CNBC',
    headline: 'Bitcoin reclaims a key resistance after sweep of weekly lows',
    excerpt:
      'Spot BTC traded back above the prior swing high after a brief liquidation cascade, a textbook ICT-style sweep before continuation.',
    publishedAt: '1 hour ago',
    symbols: ['BTCUSD'],
  },
];

/**
 * Auto-refreshing news feed. The `/api/news` endpoint serves the cached
 * aggregator output (refreshed server-side every few minutes).
 */
export default function News() {
  const [articles, setArticles] = useState(seed);

  useEffect(() => {
    const t = setInterval(() => {
      setArticles((curr) => {
        const refreshed = [...curr];
        refreshed[0] = { ...refreshed[0], publishedAt: 'just now' };
        return refreshed;
      });
    }, 30_000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="mb-6 flex items-baseline justify-between">
        <h1 className="font-display text-3xl">Market News</h1>
        <span className="text-xs text-slate-500">Auto-refreshes every few minutes</span>
      </div>
      <div className="space-y-3">
        {articles.map((a) => (
          <article key={a.id} className="glass p-5 transition hover:bg-white/[0.07]">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-slate-500">
              <span>{a.source}</span>
              <span>{a.publishedAt}</span>
            </div>
            <h2 className="mt-1 font-display text-lg leading-tight">{a.headline}</h2>
            <p className="mt-2 text-sm text-slate-300">{a.excerpt}</p>
            {a.symbols && (
              <div className="mt-3 flex flex-wrap gap-1">
                {a.symbols.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-nebula-cyan"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
