'use client';

import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/format';

interface Props {
  value: number;
  onChange: (n: number) => void;
  size?: 'sm' | 'md';
  label?: string;
}

export default function QtyStepper({ value, onChange, size = 'md', label = 'Quantity' }: Props) {
  const btn = cn('grid h-full place-items-center hover:text-brand-700 disabled:opacity-40', size === 'sm' ? 'w-8' : 'w-[38px]');
  return (
    <div className={cn('inline-flex items-center rounded-[10px] border border-line bg-white', size === 'sm' ? 'h-[34px]' : 'h-11')}>
      <button type="button" className={btn} aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Minus size={16} />
      </button>
      <input
        type="number"
        min={1}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Math.max(1, Number(e.target.value) || 1))}
        className="no-spin w-9 bg-transparent text-center font-bold outline-none"
      />
      <button type="button" className={btn} aria-label="Increase quantity" onClick={() => onChange(value + 1)}>
        <Plus size={16} />
      </button>
    </div>
  );
}
