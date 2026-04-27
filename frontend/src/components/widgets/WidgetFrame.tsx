import { ReactNode } from 'react';

interface Props {
  title: string;
  subtitle?: string;
  onClose?: () => void;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Common chrome around every dashboard widget. Drag handle is the title bar
 * (`.widget-handle` is the class react-grid-layout looks for).
 */
export default function WidgetFrame({
  title,
  subtitle,
  onClose,
  actions,
  children,
  className = '',
}: Props) {
  return (
    <div className={`glass flex h-full flex-col ${className}`}>
      <div className="widget-handle flex shrink-0 cursor-move items-center justify-between border-b border-white/5 px-4 py-2">
        <div className="min-w-0">
          <div className="truncate font-display text-sm font-semibold">{title}</div>
          {subtitle && <div className="truncate text-[11px] text-slate-500">{subtitle}</div>}
        </div>
        <div className="flex items-center gap-1">
          {actions}
          {onClose && (
            <button
              onClick={onClose}
              aria-label="Close widget"
              className="rounded p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>
      </div>
      <div className="flex-1 overflow-hidden">{children}</div>
    </div>
  );
}
