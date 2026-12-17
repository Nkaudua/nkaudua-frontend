import { Star } from 'lucide-react';

/** Single-star rating as shown in the design: ★ 4.8 (2k+) */
export default function Stars({ rating, label, full = false }: { rating: number; label: string; full?: boolean }) {
  return (
    <p className="flex items-center gap-1 text-[13px]">
      {full ? (
        <span className="flex gap-0.5" aria-hidden>
          {[1, 2, 3, 4, 5].map((i) => (
            <Star key={i} size={14} className="text-star" fill={i <= Math.round(rating) ? 'currentColor' : 'none'} />
          ))}
        </span>
      ) : (
        <Star size={14} className="text-star" fill="currentColor" aria-hidden />
      )}
      <b className="font-bold">{rating}</b>
      <span className="text-muted">({label}{full ? ' reviews' : ''})</span>
      <span className="sr-only">out of 5 stars</span>
    </p>
  );
}
