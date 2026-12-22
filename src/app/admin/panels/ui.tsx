import { cn } from '@/lib/format';

export const input = 'rounded-[10px] border border-[#e6dfd3] bg-white px-3 py-2 text-sm outline-none focus:border-brand-600';
export const small = 'rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-semibold hover:bg-cream disabled:opacity-50';

export function Note({ error, expired }: { error: string; expired?: boolean }) {
  if (!error) return null;
  return (
    <p role="alert" className="mb-3 rounded-[20px] bg-accent-100 px-4 py-3 text-sm font-semibold">
      {error} {expired && <a href="/admin/login" className="text-brand-700 underline">Sign in</a>}
    </p>
  );
}

export const Empty = ({ children }: { children: React.ReactNode }) => <p className="rounded-[26px] bg-white p-10 text-center text-muted shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">{children}</p>;

export function Tile({ label, value, tone = 'bg-brand-50' }: { label: string; value: string; tone?: string }) {
  return (
    <div className={cn('rounded-[26px] border border-black/[0.04] p-4', tone)}>
      <p className="text-[22px] font-extrabold tracking-tight">{value}</p>
      <p className="text-[13px] text-ink-2">{label}</p>
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div className="mb-3 flex flex-wrap gap-2" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)} className={cn('rounded-full border px-3.5 py-1.5 text-sm font-semibold', value === t.id ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-white')}>
          {t.label}
        </button>
      ))}
    </div>
  );
}
