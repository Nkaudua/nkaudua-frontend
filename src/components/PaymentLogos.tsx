import { cn } from '@/lib/format';

/** Simple text/shape marks for accepted payment methods. Swap for official brand assets before launch. */
export default function PaymentLogos({ small = false, className }: { small?: boolean; className?: string }) {
  return (
    <div className={cn('flex items-center', small ? 'gap-2.5' : 'gap-[22px]', className)} aria-label="Accepted payments: Visa, Mastercard, Paystack">
      <span className={cn('font-black italic tracking-tight text-[#1a1f71]', small ? 'text-[15px]' : 'text-xl')}>VISA</span>
      <span className="inline-flex" aria-hidden>
        <i className={cn('block rounded-full bg-[#eb001b]', small ? 'size-[15px]' : 'size-5')} />
        <i className={cn('-ml-2 block rounded-full bg-[#f79e1b] mix-blend-multiply', small ? 'size-[15px]' : 'size-5')} />
      </span>
      {!small && (
        <span className="inline-flex items-center gap-1.5 text-[15px] font-extrabold text-[#011b33]">
          <b aria-hidden className="block h-3.5 w-3 bg-[repeating-linear-gradient(180deg,#00c3f7_0_2.5px,transparent_2.5px_4px)]" />
          Paystack
        </span>
      )}
    </div>
  );
}
