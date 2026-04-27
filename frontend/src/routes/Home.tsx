import { useCallback, useEffect, useState } from 'react';
import GridLayout, { Layout } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import ChartWidget from '../components/widgets/ChartWidget';
import StockTickerWidget from '../components/widgets/StockTickerWidget';
import NewsWidget from '../components/widgets/NewsWidget';
import PortfolioWidget from '../components/widgets/PortfolioWidget';
import IndexInfoWidget from '../components/widgets/IndexInfoWidget';
import BrowserWidget from '../components/widgets/BrowserWidget';
import SymbolSearch from '../components/SymbolSearch';

type WidgetId = 'chart' | 'ticker' | 'news' | 'portfolio' | 'index' | 'browser';

interface PersistedState {
  open: WidgetId[];
  layout: Layout[];
  symbols: string[];
  active: string;
}

const defaultLayout: Layout[] = [
  { i: 'chart',    x: 0, y: 0, w: 8, h: 14, minW: 4, minH: 8 },
  { i: 'ticker',   x: 8, y: 0, w: 4, h: 7,  minW: 2, minH: 4 },
  { i: 'news',     x: 8, y: 7, w: 4, h: 7,  minW: 2, minH: 4 },
  { i: 'portfolio',x: 0, y: 14, w: 6, h: 6, minW: 3, minH: 4 },
  { i: 'index',    x: 6, y: 14, w: 6, h: 6, minW: 4, minH: 4 },
  { i: 'browser',  x: 0, y: 20, w: 6, h: 6, minW: 3, minH: 4 },
];

const STORAGE = 'tradeio.dashboard.v1';

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (raw) return JSON.parse(raw) as PersistedState;
  } catch {
    /* ignore */
  }
  return {
    open: ['chart', 'ticker', 'news', 'portfolio', 'index', 'browser'],
    layout: defaultLayout,
    symbols: ['^NDX', 'AAPL', 'BTC-USD'],
    active: '^NDX',
  };
}

export default function Home() {
  const [state, setState] = useState<PersistedState>(loadState);
  const [width, setWidth] = useState(window.innerWidth - 32);

  // Resize listener
  useResize(() => setWidth(window.innerWidth - 32));

  const persist = useCallback((next: PersistedState) => {
    setState(next);
    localStorage.setItem(STORAGE, JSON.stringify(next));
  }, []);

  function close(id: WidgetId) {
    persist({ ...state, open: state.open.filter((w) => w !== id) });
  }
  function reopen(id: WidgetId) {
    if (state.open.includes(id)) return;
    persist({ ...state, open: [...state.open, id] });
  }
  function onLayoutChange(layout: Layout[]) {
    persist({ ...state, layout });
  }
  function pickSymbol(s: string) {
    const symbols = state.symbols.includes(s) ? state.symbols : [...state.symbols, s];
    persist({ ...state, symbols, active: s });
  }
  function removeSymbol(s: string) {
    const symbols = state.symbols.filter((x) => x !== s);
    persist({ ...state, symbols, active: symbols[0] ?? '' });
  }
  function resetLayout() {
    persist({
      open: ['chart', 'ticker', 'news', 'portfolio', 'index', 'browser'],
      layout: defaultLayout,
      symbols: state.symbols,
      active: state.active,
    });
  }

  const closed: WidgetId[] = (['chart', 'ticker', 'news', 'portfolio', 'index', 'browser'] as WidgetId[]).filter(
    (w) => !state.open.includes(w),
  );

  return (
    <div className="px-4 py-4">
      <div className="relative mb-3 flex items-center gap-3">
        <h1 className="font-display text-xl shrink-0">Dashboard</h1>
        <div className="pointer-events-none absolute inset-x-0 flex justify-center">
          <div className="pointer-events-auto w-full max-w-xl px-4">
            <SymbolSearch onPick={pickSymbol} />
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2 shrink-0">
          {closed.length > 0 && (
            <div className="flex items-center gap-1">
              <span className="text-xs text-slate-500">Reopen:</span>
              {closed.map((c) => (
                <button
                  key={c}
                  onClick={() => reopen(c)}
                  className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] capitalize hover:bg-white/10"
                >
                  + {c}
                </button>
              ))}
            </div>
          )}
          <button
            onClick={resetLayout}
            className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300 hover:bg-white/5"
          >
            Reset layout
          </button>
        </div>
      </div>

      <GridLayout
        className="layout"
        layout={state.layout.filter((l) => state.open.includes(l.i as WidgetId))}
        cols={12}
        rowHeight={32}
        width={width}
        margin={[12, 12]}
        draggableHandle=".widget-handle"
        onLayoutChange={onLayoutChange}
      >
        {state.open.includes('chart') && (
          <div key="chart">
            <ChartWidget
              symbols={state.symbols}
              activeSymbol={state.active}
              onSelectSymbol={(s) => persist({ ...state, active: s })}
              onClose={() => close('chart')}
              onRemoveSymbol={removeSymbol}
            />
          </div>
        )}
        {state.open.includes('ticker') && (
          <div key="ticker">
            <StockTickerWidget onClose={() => close('ticker')} onPick={pickSymbol} />
          </div>
        )}
        {state.open.includes('news') && (
          <div key="news">
            <NewsWidget onClose={() => close('news')} />
          </div>
        )}
        {state.open.includes('portfolio') && (
          <div key="portfolio">
            <PortfolioWidget onClose={() => close('portfolio')} />
          </div>
        )}
        {state.open.includes('index') && (
          <div key="index">
            <IndexInfoWidget symbol={state.active || 'NDX'} onClose={() => close('index')} />
          </div>
        )}
        {state.open.includes('browser') && (
          <div key="browser">
            <BrowserWidget onPick={pickSymbol} onClose={() => close('browser')} />
          </div>
        )}
      </GridLayout>
    </div>
  );
}

function useResize(fn: () => void) {
  useEffect(() => {
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, [fn]);
}
