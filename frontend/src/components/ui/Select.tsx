import { useEffect, useRef, useState } from 'react';

export interface SelectOption<V extends string = string> {
  value: V;
  label: string;
}

interface Props<V extends string = string> {
  value: V;
  options: SelectOption<V>[];
  onChange: (value: V) => void;
  className?: string;
  ariaLabel?: string;
}

/**
 * Custom dropdown that matches the trade.io glass aesthetic: rounded,
 * translucent, with a blurred panel. Replaces native <select> so we can
 * style the open menu (which browsers won't let you do).
 */
export default function Select<V extends string = string>({
  value,
  options,
  onChange,
  className = '',
  ariaLabel,
}: Props<V>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-left text-xs text-white backdrop-blur-md transition hover:border-white/20 hover:bg-white/[0.09]"
      >
        <span className="truncate">{current?.label ?? value}</span>
        <span aria-hidden className="text-[10px] text-slate-400">▾</span>
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-60 overflow-y-auto rounded-2xl border border-white/10 bg-sky-950/80 p-1 shadow-2xl shadow-sky-950/50 backdrop-blur-xl"
        >
          {options.map((o) => {
            const selected = o.value === value;
            return (
              <li key={o.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs transition ${
                    selected
                      ? 'bg-nebula-cyan/20 text-nebula-cyan'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <span>{o.label}</span>
                  {selected && <span aria-hidden>✓</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
