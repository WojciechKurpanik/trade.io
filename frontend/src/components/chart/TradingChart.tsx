import { useEffect, useRef } from 'react';
import {
  createChart,
  ColorType,
  type IChartApi,
  type ISeriesApi,
  type Time,
  CrosshairMode,
} from 'lightweight-charts';

export interface Candle {
  time: Time;
  open: number;
  high: number;
  low: number;
  close: number;
}

export type DrawingShape =
  | { kind: 'trendline'; id: string; color: string; a: { time: Time; price: number }; b: { time: Time; price: number } }
  | { kind: 'horizontal'; id: string; color: string; price: number }
  | { kind: 'rect'; id: string; color: string; a: { time: Time; price: number }; b: { time: Time; price: number } };

export type DrawTool = 'cursor' | 'trendline' | 'horizontal' | 'rect';

interface Props {
  candles: Candle[];
  extraLines?: { id: string; color: string; data: { time: Time; value: number }[] }[];
  tool?: DrawTool;
  drawings?: DrawingShape[];
  onDrawingsChange?: (next: DrawingShape[]) => void;
  /** Called once a multi-click drawing is complete, so the parent can return to cursor. */
  onToolReset?: () => void;
}

const drawingColor = '#3fc1c9';

export default function TradingChart({
  candles,
  extraLines = [],
  tool = 'cursor',
  drawings = [],
  onDrawingsChange,
  onToolReset,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const lineSeriesRef = useRef<Map<string, ISeriesApi<'Line'>>>(new Map());

  // Refs that the click handler / redraw needs to read live values from.
  const toolRef = useRef(tool);
  const drawingsRef = useRef(drawings);
  const onChangeRef = useRef(onDrawingsChange);
  const onResetRef = useRef(onToolReset);
  const pendingRef = useRef<{ time: Time; price: number } | null>(null);
  const hoverRef = useRef<{ x: number; y: number } | null>(null);
  toolRef.current = tool;
  drawingsRef.current = drawings;
  onChangeRef.current = onDrawingsChange;
  onResetRef.current = onToolReset;

  // --- chart setup (runs once) -------------------------------------------- //
  useEffect(() => {
    const container = containerRef.current;
    const overlay = overlayRef.current;
    if (!container || !overlay || chartRef.current) return;

    const chart = createChart(container, {
      width: container.clientWidth || 600,
      height: container.clientHeight || 400,
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#cbd5e1',
        fontFamily: 'JetBrains Mono, monospace',
      },
      grid: {
        vertLines: { color: 'rgba(255,255,255,0.04)' },
        horzLines: { color: 'rgba(255,255,255,0.04)' },
      },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: 'rgba(255,255,255,0.08)' },
      timeScale: {
        borderColor: 'rgba(255,255,255,0.08)',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const series = chart.addCandlestickSeries({
      upColor: '#22c55e',
      downColor: '#ef4444',
      wickUpColor: '#22c55e',
      wickDownColor: '#ef4444',
      borderVisible: false,
    });

    chartRef.current = chart;
    seriesRef.current = series;

    const sizeOverlay = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      const dpr = window.devicePixelRatio || 1;
      overlay.width = Math.max(1, Math.floor(w * dpr));
      overlay.height = Math.max(1, Math.floor(h * dpr));
      overlay.style.width = `${w}px`;
      overlay.style.height = `${h}px`;
      const ctx = overlay.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    sizeOverlay();

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) chart.resize(w, h);
      sizeOverlay();
      redraw();
    });
    ro.observe(container);

    const redraw = () => {
      const c = overlayRef.current;
      const s = seriesRef.current;
      const ch = chartRef.current;
      if (!c || !s || !ch) return;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, c.width, c.height);

      const ts = ch.timeScale();
      const project = (time: Time, price: number) => {
        const x = ts.timeToCoordinate(time);
        const y = s.priceToCoordinate(price);
        if (x == null || y == null) return null;
        return { x, y };
      };

      const w = c.clientWidth;

      for (const d of drawingsRef.current) {
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (d.kind === 'trendline') {
          const a = project(d.a.time, d.a.price);
          const b = project(d.b.time, d.b.price);
          if (a && b) {
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
            drawHandle(ctx, a.x, a.y, d.color);
            drawHandle(ctx, b.x, b.y, d.color);
          }
        } else if (d.kind === 'horizontal') {
          const y = s.priceToCoordinate(d.price);
          if (y != null) {
            ctx.setLineDash([4, 4]);
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = d.color;
            ctx.font = '10px JetBrains Mono, monospace';
            ctx.fillText(d.price.toFixed(2), 6, y - 4);
          }
        } else if (d.kind === 'rect') {
          const a = project(d.a.time, d.a.price);
          const b = project(d.b.time, d.b.price);
          if (a && b) {
            const x = Math.min(a.x, b.x);
            const y = Math.min(a.y, b.y);
            const ww = Math.abs(b.x - a.x);
            const hh = Math.abs(b.y - a.y);
            ctx.fillStyle = d.color + '22';
            ctx.fillRect(x, y, ww, hh);
            ctx.strokeRect(x, y, ww, hh);
          }
        }
      }

      // Pending preview: line from first click to current hover.
      const pending = pendingRef.current;
      const hover = hoverRef.current;
      if (pending && hover && (toolRef.current === 'trendline' || toolRef.current === 'rect')) {
        const a = project(pending.time, pending.price);
        if (a) {
          ctx.strokeStyle = drawingColor;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          if (toolRef.current === 'trendline') {
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(hover.x, hover.y);
            ctx.stroke();
          } else {
            const x = Math.min(a.x, hover.x);
            const y = Math.min(a.y, hover.y);
            const ww = Math.abs(hover.x - a.x);
            const hh = Math.abs(hover.y - a.y);
            ctx.strokeRect(x, y, ww, hh);
          }
          ctx.setLineDash([]);
        }
      }
    };

    chart.timeScale().subscribeVisibleLogicalRangeChange(redraw);
    chart.subscribeCrosshairMove(redraw);

    // Click handler for placing drawings.
    const onPointerDown = (e: PointerEvent) => {
      if (toolRef.current === 'cursor') return;
      e.preventDefault();
      e.stopPropagation();
      const rect = overlay.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const t = chart.timeScale().coordinateToTime(x);
      const p = series.coordinateToPrice(y);
      if (t == null || p == null) return;

      const id = 'd_' + Math.random().toString(36).slice(2, 9);
      const cur = drawingsRef.current;

      if (toolRef.current === 'horizontal') {
        onChangeRef.current?.([...cur, { kind: 'horizontal', id, color: drawingColor, price: p }]);
        onResetRef.current?.();
      } else if (toolRef.current === 'trendline' || toolRef.current === 'rect') {
        if (!pendingRef.current) {
          pendingRef.current = { time: t, price: p };
        } else {
          const a = pendingRef.current;
          pendingRef.current = null;
          const kind = toolRef.current;
          onChangeRef.current?.([
            ...cur,
            { kind, id, color: drawingColor, a, b: { time: t, price: p } } as DrawingShape,
          ]);
          onResetRef.current?.();
        }
      }
      redraw();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (toolRef.current === 'cursor' || !pendingRef.current) {
        hoverRef.current = null;
        return;
      }
      const rect = overlay.getBoundingClientRect();
      hoverRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      redraw();
    };

    overlay.addEventListener('pointerdown', onPointerDown);
    overlay.addEventListener('pointermove', onPointerMove);

    redraw();

    return () => {
      overlay.removeEventListener('pointerdown', onPointerDown);
      overlay.removeEventListener('pointermove', onPointerMove);
      ro.disconnect();
      lineSeriesRef.current.clear();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  // Update candle data when it changes.
  useEffect(() => {
    seriesRef.current?.setData(candles);
  }, [candles]);

  // Reconcile overlay line series.
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    const map = lineSeriesRef.current;
    const wantedIds = new Set(extraLines.map((l) => l.id));

    for (const [id, s] of map) {
      if (!wantedIds.has(id)) {
        chart.removeSeries(s);
        map.delete(id);
      }
    }
    for (const l of extraLines) {
      let s = map.get(l.id);
      if (!s) {
        s = chart.addLineSeries({ color: l.color, lineWidth: 2, priceLineVisible: false });
        map.set(l.id, s);
      }
      s.setData(l.data);
    }
  }, [extraLines]);

  // Redraw overlay when drawings change.
  useEffect(() => {
    const c = overlayRef.current;
    const s = seriesRef.current;
    const ch = chartRef.current;
    if (!c || !s || !ch) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    const ts = ch.timeScale();
    const w = c.clientWidth;
    for (const d of drawings) {
      ctx.strokeStyle = d.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (d.kind === 'trendline') {
        const ax = ts.timeToCoordinate(d.a.time);
        const ay = s.priceToCoordinate(d.a.price);
        const bx = ts.timeToCoordinate(d.b.time);
        const by = s.priceToCoordinate(d.b.price);
        if (ax != null && ay != null && bx != null && by != null) {
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      } else if (d.kind === 'horizontal') {
        const y = s.priceToCoordinate(d.price);
        if (y != null) {
          ctx.setLineDash([4, 4]);
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = d.color;
          ctx.font = '10px JetBrains Mono, monospace';
          ctx.fillText(d.price.toFixed(2), 6, y - 4);
        }
      } else if (d.kind === 'rect') {
        const ax = ts.timeToCoordinate(d.a.time);
        const ay = s.priceToCoordinate(d.a.price);
        const bx = ts.timeToCoordinate(d.b.time);
        const by = s.priceToCoordinate(d.b.price);
        if (ax != null && ay != null && bx != null && by != null) {
          const x = Math.min(ax, bx);
          const y = Math.min(ay, by);
          const ww = Math.abs(bx - ax);
          const hh = Math.abs(by - ay);
          ctx.fillStyle = d.color + '22';
          ctx.fillRect(x, y, ww, hh);
          ctx.strokeRect(x, y, ww, hh);
        }
      }
    }
  }, [drawings]);

  // Cursor changes when a tool is active.
  const cursor =
    tool === 'cursor'
      ? 'default'
      : tool === 'horizontal'
      ? 'ns-resize'
      : 'crosshair';

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <canvas
        ref={overlayRef}
        className="absolute inset-0 z-10"
        style={{ pointerEvents: tool === 'cursor' ? 'none' : 'auto', cursor }}
      />
    </div>
  );
}

function drawHandle(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.save();
  ctx.fillStyle = '#0b1027';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
