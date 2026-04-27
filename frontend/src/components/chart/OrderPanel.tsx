import { useState } from 'react';
import Select from '../ui/Select';
import Switch from '../ui/Switch';

interface Props {
  symbol: string;
  price: number;
  onSubmit: (order: Order) => void;
}

export interface Order {
  symbol: string;
  side: 'buy' | 'sell';
  qty: number;
  type: 'market' | 'limit';
  limitPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
}

const typeOptions = [
  { value: 'market', label: 'Market' },
  { value: 'limit', label: 'Limit' },
] as const;

export default function OrderPanel({ symbol, price, onSubmit }: Props) {
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [qty, setQty] = useState(1);
  const [type, setType] = useState<'market' | 'limit'>('market');
  const [limitPrice, setLimitPrice] = useState(price);
  const [useSl, setUseSl] = useState(false);
  const [useTp, setUseTp] = useState(false);
  const [sl, setSl] = useState(() => +(price * 0.98).toFixed(2));
  const [tp, setTp] = useState(() => +(price * 1.04).toFixed(2));

  function submit() {
    onSubmit({
      symbol,
      side,
      qty,
      type,
      limitPrice: type === 'limit' ? limitPrice : undefined,
      stopLoss: useSl ? sl : undefined,
      takeProfit: useTp ? tp : undefined,
    });
  }

  return (
    <div className="flex h-full flex-col gap-3 border-l border-white/5 bg-white/[0.02] p-3 text-sm">
      <div className="grid grid-cols-2 gap-1 rounded-full bg-white/5 p-1">
        <button
          onClick={() => setSide('buy')}
          className={`rounded-full py-1.5 font-semibold transition ${
            side === 'buy' ? 'bg-bull/20 text-bull' : 'text-slate-400 hover:text-white'
          }`}
        >
          Buy
        </button>
        <button
          onClick={() => setSide('sell')}
          className={`rounded-full py-1.5 font-semibold transition ${
            side === 'sell' ? 'bg-bear/20 text-bear' : 'text-slate-400 hover:text-white'
          }`}
        >
          Sell
        </button>
      </div>

      <Row label="Quantity">
        <NumberInput value={qty} onChange={setQty} min={0.01} step={0.01} />
      </Row>

      <Row label="Type">
        <Select<'market' | 'limit'>
          value={type}
          options={[...typeOptions]}
          onChange={setType}
          ariaLabel="Order type"
        />
      </Row>

      {type === 'limit' && (
        <Row label="Limit price">
          <NumberInput value={limitPrice} onChange={setLimitPrice} step={0.01} />
        </Row>
      )}

      <ToggleRow
        label="Stop loss"
        on={useSl}
        onToggle={setUseSl}
        value={sl}
        onChange={setSl}
        accent="bear"
      />
      <ToggleRow
        label="Take profit"
        on={useTp}
        onToggle={setUseTp}
        value={tp}
        onChange={setTp}
        accent="bull"
      />

      <div className="mt-auto rounded-xl border border-white/5 bg-white/[0.03] p-2 font-mono text-xs">
        <div className="flex justify-between text-slate-500">
          <span>Estimated cost</span>
          <span className="text-white">${(qty * price).toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-slate-500">
          <span>Last price</span>
          <span className="text-white">${price.toFixed(2)}</span>
        </div>
      </div>

      <button
        onClick={submit}
        className={`rounded-full py-2.5 font-semibold transition ${
          side === 'buy'
            ? 'bg-bull/80 text-white hover:bg-bull'
            : 'bg-bear/80 text-white hover:bg-bear'
        }`}
      >
        {side === 'buy' ? 'Buy' : 'Sell'} {symbol}
      </button>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex items-center justify-between gap-2">
      <span className="text-xs uppercase tracking-widest text-slate-500">{label}</span>
      <span className="w-32">{children}</span>
    </label>
  );
}

function NumberInput({
  value,
  onChange,
  min,
  step = 0.01,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  step?: number;
}) {
  return (
    <input
      type="number"
      min={min}
      step={step}
      value={Number.isFinite(value) ? value : 0}
      onChange={(e) => onChange(parseFloat(e.target.value || '0'))}
      className="w-full rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 font-mono text-xs text-white backdrop-blur-md focus:border-nebula-cyan/60 focus:outline-none"
    />
  );
}

function ToggleRow({
  label,
  on,
  onToggle,
  value,
  onChange,
  accent,
}: {
  label: string;
  on: boolean;
  onToggle: (v: boolean) => void;
  value: number;
  onChange: (v: number) => void;
  accent: 'bull' | 'bear';
}) {
  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-2.5">
      <div className="flex items-center justify-between gap-2">
        <Switch checked={on} onChange={onToggle} accent={accent} />
        <span
          className={`text-xs uppercase tracking-widest ${
            on ? `text-${accent}` : 'text-slate-500'
          }`}
        >
          {label}
        </span>
      </div>
      <div className="mt-2">
        <NumberInput value={value} onChange={onChange} step={0.01} />
      </div>
    </div>
  );
}
