import type { ComponentProps } from 'react';
import { cn } from '@/lib/format';

/* One icon on the side rail. The selected one is carved out: a white tab that
   runs to the rail's edge, with curved corners above and below so it melts into the page. */
export const railTab = (active: boolean) =>
  cn(
    'relative mb-1 flex h-[clamp(1.75rem,calc((100vh-14rem)/11),3rem)] w-[calc(100%-0.5rem)] flex-none items-center gap-3 whitespace-nowrap pl-4 text-left text-[14.5px] font-semibold transition max-sm:w-[calc(100%-0.375rem)] max-sm:gap-2 max-sm:pl-2.5 max-sm:text-[12px]',
    active
      ? 'z-10 ml-2 rounded-l-full bg-white text-brand-700 max-sm:ml-1.5 ' +
          'before:absolute before:-top-5 before:right-0 before:size-5 before:[background:radial-gradient(circle_at_0_0,transparent_19.5px,#fff_20px)] ' +
          'after:absolute after:-bottom-5 after:right-0 after:size-5 after:[background:radial-gradient(circle_at_0_100%,transparent_19.5px,#fff_20px)]'
      : 'ml-2 rounded-full text-white/75 hover:text-white max-sm:ml-1.5 [&:hover>svg]:scale-110',
  );

export function RailButton({ active, className, ...props }: { active: boolean } & ComponentProps<'button'>) {
  return <button type="button" aria-current={active ? 'page' : undefined} className={cn(railTab(active), className)} {...props} />;
}
