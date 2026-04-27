import { useMemo, useRef, useState } from 'react';
import WidgetFrame from './WidgetFrame';
import TradingChart, { type DrawingShape } from '../chart/TradingChart';
import DrawingToolbar, { type DrawTool } from '../chart/DrawingToolbar';
import OrderPanel, { Order } from '../chart/OrderPanel';
import { useCandles, useQuote, sma } from '../../lib/marketData';
import { usePortfolio } from '../../lib/portfolio';
import { useAuth } from '../../lib/auth';

interface Props {
  symbols: string[];
  activeSymbol: string;
  onSelectSymbol: (s: string) => void;
  onClose?: () => void;
  onRemoveSymbol: (s: string) => void;
}

const overlayColors = { sma20: '#3fc1c9', sma50: '#b14ea8', sma200: '#f6f4d2' };

export default function ChartWidget({
  symbols,
  activeSymbol,
  onSelectSymbol,
  onClose,
  onRemoveSymbol,
}: Props) {
  const tabsRef = useRef<HTMLDivElement>(null);
  const active = symbols.includes(activeSymbol) ? activeSymbol : symbols[0] ?? '^NDX';

  const [tool, setTool] = useState<DrawTool>('cursor');
  const [overlays, setOverlays] = useState({ sma20: true, sma50: false, sma200: false });
  const [drawings, setDrawings] = useState<Record<string, DrawingShape[]>>({});
  const open = usePortfolio((s) => s.open);
  const updateUser = useAuth((s) => s.updateUser);
  const user = useAuth((s) => s.user);

  const { candles } = useCandles(active);
  const quote = useQuote(active);
  const lastPrice = quote.price;

  const extraLines = useMemo(() => {
    const out = [] as { id: string; color: string; data: { time: import('lightweight-charts').Time; value: number }[] }[];
    if (overlays.sma20) out.push({ id: 'sma20', color: overlayColors.sma20, data: sma(candles, 20) });
    if (overlays.sma50) out.push({ id: 'sma50', color: overlayColors.sma50, data: sma(candles, 50) });
    if (overlays.sma200) out.push({ id: 'sma200', color: overlayColors.sma200, data: sma(candles, 200) });
    return out;
  }, [candles, overlays]);

  function placeOrder(o: Order) {
    if (!user) return;
    const cost = o.qty * lastPrice;
    if (o.side === 'buy' && cost > user.balance) {
      alert(`Insufficient artificial balance. Have $${user.balance.toFixed(2)}, need $${cost.toFixed(2)}.`);
      return;
    }
    open(o, lastPrice);
    updateUser({ balance: user.balance - (o.side === 'buy' ? cost : 0) });
  }

  function scrollTabs(dir: 1 | -1) {
    tabsRef.current?.scrollBy({ left: dir * 200, behavior: 'smooth' });
  }

  const activeDrawings = drawings[active] ?? [];
  const setActiveDrawings = (next: DrawingShape[]) =>
    setDrawings((d) => ({ ...d, [active]: next }));

  return (
    <WidgetFrame title="Chart" subtitle={`${active} · $${lastPrice.toFixed(2)}`} onClose={onClose}>
      <div className="flex h-full flex-col">
        <div
          className="flex items-center gap-1 border-b border-white/5 bg-white/[0.02] px-2 py-1"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => scrollTabs(-1)}
            className="px-1 text-slate-500 hover:text-white"
            aria-label="Scroll tabs left"
          >
            ‹
          </button>
          <div ref={tabsRef} className="flex flex-1 gap-1 overflow-x-auto scroll-smooth">
            {symbols.map((s) => (
              <div
                key={s}
                className={`group flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-mono transition ${
                  s === active
                    ? 'bg-nebula-cyan/20 text-nebula-cyan'
                    : 'text-slate-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                <button onClick={() => onSelectSymbol(s)}>{s}</button>
                <button
                  className="opacity-0 transition group-hover:opacity-100"
                  onClick={() => onRemoveSymbol(s)}
                  aria-label={`Close ${s}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={() => scrollTabs(1)}
            className="px-1 text-slate-500 hover:text-white"
            aria-label="Scroll tabs right"
          >
            ›
          </button>
        </div>

        <div className="grid h-full min-h-0 flex-1 grid-cols-[44px_minmax(0,1fr)_240px]">
          <DrawingToolbar
            active={tool}
            onSelect={setTool}
            overlays={overlays}
            onToggleOverlay={(k) => setOverlays((o) => ({ ...o, [k]: !o[k] }))}
            onClear={() => setActiveDrawings([])}
          />
          <div className="relative min-h-0">
            <TradingChart
              candles={candles}
              extraLines={extraLines}
              tool={tool}
              drawings={activeDrawings}
              onDrawingsChange={setActiveDrawings}
              onToolReset={() => setTool('cursor')}
            />
          </div>
          <OrderPanel symbol={active} price={lastPrice} onSubmit={placeOrder} />
        </div>
      </div>
    </WidgetFrame>
  );
}
