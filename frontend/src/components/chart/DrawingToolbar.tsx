export type DrawTool = 'cursor' | 'trendline' | 'horizontal' | 'rect';

interface Props {
  active: DrawTool;
  onSelect: (tool: DrawTool) => void;
  overlays: { sma20: boolean; sma50: boolean; sma200: boolean };
  onToggleOverlay: (k: 'sma20' | 'sma50' | 'sma200') => void;
  onClear: () => void;
}

const drawTools: { id: DrawTool; label: string; title: string }[] = [
  { id: 'cursor', label: '↖', title: 'Cursor' },
  { id: 'trendline', label: '╱', title: 'Trend line (click two points)' },
  { id: 'horizontal', label: '─', title: 'Horizontal line (click a price)' },
  { id: 'rect', label: '▭', title: 'Rectangle / FVG box (click two corners)' },
];

export default function DrawingToolbar({ active, onSelect, overlays, onToggleOverlay, onClear }: Props) {
  return (
    <div
      className="flex flex-col gap-2 border-r border-white/5 bg-white/[0.02] p-2"
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div className="flex flex-col gap-1">
        {drawTools.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelect(t.id)}
            title={t.title}
            className={`h-8 w-8 rounded-lg text-sm transition ${
              active === t.id
                ? 'bg-nebula-cyan/25 text-nebula-cyan ring-1 ring-nebula-cyan/40'
                : 'text-slate-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
        <button
          onClick={onClear}
          title="Clear all drawings"
          className="h-8 w-8 rounded-lg text-sm text-slate-400 hover:bg-bear/20 hover:text-bear"
        >
          🗑
        </button>
      </div>
      <div className="my-1 h-px bg-white/10" />
      <div className="flex flex-col gap-1 text-[10px]">
        <Toggle on={overlays.sma20} onClick={() => onToggleOverlay('sma20')} title="20-period SMA">20</Toggle>
        <Toggle on={overlays.sma50} onClick={() => onToggleOverlay('sma50')} title="50-period SMA">50</Toggle>
        <Toggle on={overlays.sma200} onClick={() => onToggleOverlay('sma200')} title="200-period SMA">200</Toggle>
      </div>
    </div>
  );
}

function Toggle({
  on,
  onClick,
  title,
  children,
}: {
  on: boolean;
  onClick: () => void;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`h-7 w-8 rounded-lg font-mono uppercase transition ${
        on ? 'bg-nebula-pink/25 text-nebula-pink ring-1 ring-nebula-pink/40' : 'text-slate-500 hover:bg-white/10'
      }`}
    >
      {children}
    </button>
  );
}
