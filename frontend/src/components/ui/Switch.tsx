interface Props {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  accent?: 'cyan' | 'bull' | 'bear';
  className?: string;
}

const accentMap = {
  cyan: 'bg-nebula-cyan',
  bull: 'bg-bull',
  bear: 'bg-bear',
} as const;

/**
 * Glassy pill switch with an animated thumb. Replaces the default browser
 * checkbox so the visual language is consistent across the app.
 */
export default function Switch({ checked, onChange, label, accent = 'cyan', className = '' }: Props) {
  return (
    <label className={`flex cursor-pointer items-center gap-2 ${className}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full border border-white/10 backdrop-blur-md transition ${
          checked ? accentMap[accent] + '/30' : 'bg-white/5'
        }`}
      >
        <span
          className={`absolute top-0.5 h-3.5 w-3.5 rounded-full transition-all ${
            checked ? `left-[18px] ${accentMap[accent]}` : 'left-0.5 bg-slate-400'
          }`}
        />
      </button>
      {label && <span className="text-xs uppercase tracking-widest text-slate-300">{label}</span>}
    </label>
  );
}
