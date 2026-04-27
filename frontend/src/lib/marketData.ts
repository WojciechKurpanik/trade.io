import { useEffect, useState } from 'react';
import type { Candle } from '../components/chart/TradingChart';
import type { Time } from 'lightweight-charts';
import { api } from './api';

export const sampleSymbols: { symbol: string; name: string }[] = [
  { symbol: '^NDX',     name: 'NASDAQ 100 Index' },
  { symbol: '^GSPC',    name: 'S&P 500 Index' },
  { symbol: '^DJI',     name: 'Dow Jones Industrial Average' },
  { symbol: '^IXIC',    name: 'NASDAQ Composite' },
  { symbol: '^FTSE',    name: 'FTSE 100' },
  { symbol: '^GDAXI',   name: 'DAX Performance Index' },
  { symbol: '^N225',    name: 'Nikkei 225' },
  { symbol: 'AAPL',     name: 'Apple Inc.' },
  { symbol: 'MSFT',     name: 'Microsoft Corporation' },
  { symbol: 'GOOGL',    name: 'Alphabet Inc. (Google)' },
  { symbol: 'AMZN',     name: 'Amazon.com Inc.' },
  { symbol: 'NVDA',     name: 'NVIDIA Corporation' },
  { symbol: 'META',     name: 'Meta Platforms Inc. (Facebook)' },
  { symbol: 'TSLA',     name: 'Tesla Inc.' },
  { symbol: 'NFLX',     name: 'Netflix Inc.' },
  { symbol: 'AMD',      name: 'Advanced Micro Devices' },
  { symbol: 'INTC',     name: 'Intel Corporation' },
  { symbol: 'JPM',      name: 'JPMorgan Chase & Co.' },
  { symbol: 'V',        name: 'Visa Inc.' },
  { symbol: 'MA',       name: 'Mastercard Inc.' },
  { symbol: 'DIS',      name: 'The Walt Disney Company' },
  { symbol: 'BABA',     name: 'Alibaba Group' },
  { symbol: 'BA',       name: 'Boeing Company' },
  { symbol: 'KO',       name: 'Coca-Cola Company' },
  { symbol: 'PEP',      name: 'PepsiCo Inc.' },
  { symbol: 'WMT',      name: 'Walmart Inc.' },
  { symbol: 'NKE',      name: 'Nike Inc.' },
  { symbol: 'BTC-USD',  name: 'Bitcoin / USD' },
  { symbol: 'ETH-USD',  name: 'Ethereum / USD' },
  { symbol: 'SOL-USD',  name: 'Solana / USD' },
  { symbol: 'EURUSD=X', name: 'Euro / US Dollar' },
  { symbol: 'GBPUSD=X', name: 'British Pound / US Dollar' },
  { symbol: 'USDJPY=X', name: 'US Dollar / Japanese Yen' },
  { symbol: 'GC=F',     name: 'Gold Futures' },
  { symbol: 'CL=F',     name: 'Crude Oil Futures' },
];

export interface Quote {
  symbol: string;
  name: string;
  price: number;
  changePct: number;
}

interface ApiCandle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

interface ApiQuote {
  symbol: string;
  name: string;
  price: number;
  change_pct: number;
  timestamp: string;
}

export async function fetchCandles(
  symbol: string,
  interval = '1d',
  period = '1y',
): Promise<Candle[]> {
  const rows = await api.get<ApiCandle[]>(
    `/market/${encodeURIComponent(symbol)}/candles?interval=${interval}&period=${period}`,
  );
  return rows.map((r) => ({
    time: (Math.floor(new Date(r.time).getTime() / 1000) as unknown) as Time,
    open: r.open,
    high: r.high,
    low: r.low,
    close: r.close,
  }));
}

export async function fetchQuote(symbol: string): Promise<Quote> {
  const q = await api.get<ApiQuote>(`/market/${encodeURIComponent(symbol)}/quote`);
  return { symbol: q.symbol, name: q.name, price: q.price, changePct: q.change_pct };
}

export async function fetchQuotes(symbols: string[]): Promise<Quote[]> {
  const rows = await api.post<ApiQuote[]>(`/market/quotes`, symbols);
  return rows.map((q) => ({
    symbol: q.symbol,
    name: q.name,
    price: q.price,
    changePct: q.change_pct,
  }));
}

export function useCandles(symbol: string, interval = '1d', period = '1y') {
  const [candles, setCandles] = useState<Candle[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    fetchCandles(symbol, interval, period)
      .then((c) => {
        if (cancelled) return;
        if (c.length === 0) {
          setCandles(mockCandles(symbol));
        } else {
          setCandles(c);
        }
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : String(e));
        setCandles(mockCandles(symbol));
      });
    return () => {
      cancelled = true;
    };
  }, [symbol, interval, period]);

  return { candles: candles ?? mockCandles(symbol), error };
}

export function useQuote(symbol: string, refreshMs = 15_000) {
  const [quote, setQuote] = useState<Quote | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    async function tick() {
      try {
        const q = await fetchQuote(symbol);
        if (!cancelled) setQuote(q);
      } catch {
        if (!cancelled) setQuote(mockQuote(symbol));
      }
      if (!cancelled) timer = setTimeout(tick, refreshMs);
    }
    tick();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [symbol, refreshMs]);

  return quote ?? mockQuote(symbol);
}

export function useQuotes(symbols: string[], refreshMs = 30_000) {
  const [quotes, setQuotes] = useState<Quote[] | null>(null);
  const key = symbols.join(',');

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    async function tick() {
      try {
        const qs = await fetchQuotes(symbols);
        if (!cancelled) setQuotes(qs);
      } catch {
        if (!cancelled) setQuotes(symbols.map(mockQuote));
      }
      if (!cancelled) timer = setTimeout(tick, refreshMs);
    }
    tick();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, refreshMs]);

  return quotes ?? symbols.map(mockQuote);
}

// --- Mock fallbacks (used when the backend is unreachable) ----------------- //

export function mockCandles(symbol: string, count = 200, base?: number): Candle[] {
  let seed = 0;
  for (const c of symbol) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const rand = mulberry32(seed);
  const startBase = base ?? 50 + (seed % 200);

  const out: Candle[] = [];
  let price = startBase;
  const start = Math.floor(Date.now() / 1000) - count * 86400;
  for (let i = 0; i < count; i++) {
    const drift = (rand() - 0.48) * 2;
    const open = price;
    const close = open + drift;
    const high = Math.max(open, close) + rand() * 1.2;
    const low = Math.min(open, close) - rand() * 1.2;
    out.push({
      time: ((start + i * 86400) as unknown) as Time,
      open: round(open),
      high: round(high),
      low: round(low),
      close: round(close),
    });
    price = close;
  }
  return out;
}

export function mockQuote(symbol: string): Quote {
  const candles = mockCandles(symbol, 2);
  const last = candles[candles.length - 1];
  const prev = candles[candles.length - 2];
  const meta = sampleSymbols.find((s) => s.symbol === symbol);
  return {
    symbol,
    name: meta?.name ?? symbol,
    price: last.close,
    changePct: ((last.close - prev.close) / prev.close) * 100,
  };
}

export function sma(candles: Candle[], period: number) {
  const out: { time: Candle['time']; value: number }[] = [];
  let sum = 0;
  for (let i = 0; i < candles.length; i++) {
    sum += candles[i].close;
    if (i >= period) sum -= candles[i - period].close;
    if (i >= period - 1) out.push({ time: candles[i].time, value: sum / period });
  }
  return out;
}

function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}
