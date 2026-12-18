'use client';

import { useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/format';

/* A styled replacement for <select>, whose open list the browser won't let us style. */
export default function Dropdown<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Record<T, string>;
  onChange: (value: T) => void;
}) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const keys = Object.keys(options) as T[];

  const show = () => {
    setActive(Math.max(0, keys.indexOf(value)));
    setOpen(true);
  };
  const pick = (key: T) => {
    onChange(key);
    setOpen(false);
  };

  return (
    <div
      ref={box}
      className="relative"
      onBlur={(e) => {
        if (!box.current?.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        aria-label={`${label}: ${options[value]}`}
        /* Safari doesn't focus buttons on click, and without focus the list can't close on blur. */
        onClick={(e) => {
          e.currentTarget.focus();
          if (open) setOpen(false);
          else show();
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (!open) show();
            else setActive((a) => (a + (e.key === 'ArrowDown' ? 1 : -1) + keys.length) % keys.length);
          } else if (open && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            pick(keys[active]);
          } else if (e.key === 'Escape') {
            setOpen(false);
          }
        }}
        className="flex items-center gap-1.5 whitespace-nowrap rounded-[10px] border border-line bg-card px-3 py-2.5 text-left text-[13.5px] shadow-card outline-none transition hover:border-brand-500 focus-visible:ring-3 focus-visible:ring-brand-500/20"
      >
        <span className="text-muted">{label}:</span>
        <span className="font-semibold">{options[value]}</span>
        <ChevronDown size={16} className={cn('flex-none text-brand-700 transition', open && 'rotate-180')} />
      </button>

      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label={label}
          onMouseDown={(e) => e.preventDefault()}
          className="absolute right-0 top-full z-30 mt-2 w-max min-w-full rounded-2xl border border-line bg-white p-1.5 shadow-lift"
        >
          {keys.map((key, i) => (
            <li
              key={key}
              id={`${id}-${i}`}
              role="option"
              aria-selected={key === value}
              onClick={() => pick(key)}
              onMouseMove={() => setActive(i)}
              className={cn(
                'flex min-h-11 cursor-pointer items-center justify-between gap-5 rounded-xl px-3 text-sm',
                i === active && 'bg-brand-50',
                key === value ? 'font-semibold text-brand-800' : 'text-ink-2',
              )}
            >
              {options[key]}
              <Check size={16} strokeWidth={3} className={cn('flex-none text-brand-700', key !== value && 'invisible')} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
