import { cn } from '@/lib/format';

/* Grey placeholder shapes shown while a page loads. */
export function Bone({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-[10px] bg-[#ece5da]', className)} />;
}

function Busy({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">Loading...</span>
      {children}
    </div>
  );
}

export function CardsSkeleton({ count = 8, className }: { count?: number; className?: string }) {
  return (
    <div className={cn('grid grid-cols-4 gap-[22px] max-[1080px]:grid-cols-3 max-[760px]:grid-cols-2 max-sm:gap-3', className)}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-[14px] bg-card p-3 shadow-card">
          <Bone className="aspect-video" />
          <Bone className="mt-3 h-4 w-3/4" />
          <Bone className="mt-2 h-3.5 w-1/2" />
          <Bone className="mt-3 h-9 w-full rounded-xl" />
        </div>
      ))}
    </div>
  );
}

/* The store header while the page behind it is still loading. */
export function HeaderSkeleton() {
  return (
    <header className="bg-white shadow-[0_1px_0_var(--color-line)]" aria-hidden>
      <div className="container-ff flex h-[78px] items-center gap-7 max-[900px]:h-16 max-[900px]:gap-3.5">
        <Bone className="h-9 w-[160px] max-[900px]:w-[120px]" />
        <Bone className="h-[46px] max-w-[520px] flex-1 rounded-[14px] max-[900px]:hidden" />
        <div className="ml-auto flex gap-5">
          <Bone className="h-7 w-24 max-[900px]:hidden" />
          <Bone className="size-7 rounded-full" />
        </div>
      </div>
      <div className="h-[54px] bg-brand-900 max-[900px]:hidden" />
    </header>
  );
}

/* The landing page: purple top bar, category circles, offers, product cards. */
export function LandingSkeleton() {
  return (
    <Busy>
      <div className="h-[170px] bg-gradient-to-b from-[#52066c] to-brand-900 px-4 pt-5 md:h-[200px]">
        <div className="mx-auto flex max-w-[1200px] items-center gap-3">
          <Bone className="size-10 bg-white/20" />
          <Bone className="h-11 flex-1 rounded-[14px] bg-white/25" />
          <Bone className="size-10 bg-white/20" />
        </div>
      </div>
      <div className="relative -mt-8 rounded-t-[28px] bg-white pt-6 md:-mt-10 md:pt-10">
        <div className="mx-auto max-w-[1200px] px-4 md:px-8">
          <div className="flex gap-4 overflow-hidden md:justify-center md:gap-12">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="flex w-[74px] flex-none flex-col items-center gap-2 md:w-28">
                <Bone className="size-[66px] rounded-full md:size-24" />
                <Bone className="h-3 w-14" />
              </div>
            ))}
          </div>
          <Bone className="mt-7 h-6 w-56" />
          <div className="mt-3.5 flex gap-3 overflow-hidden">
            <Bone className="h-[196px] w-[92%] flex-none rounded-2xl md:h-[240px] md:w-[calc((100%-1.5rem)/2)]" />
            <Bone className="h-[196px] w-[84%] flex-none rounded-2xl md:h-[240px] md:w-[calc((100%-1.5rem)/4)]" />
          </div>
          <Bone className="mt-8 h-6 w-48" />
          <CardsSkeleton count={4} className="mt-3.5 !grid-cols-2 gap-3 md:!grid-cols-3 lg:!grid-cols-4" />
        </div>
      </div>
    </Busy>
  );
}

/* Shop: banner, filter panel and product grid. */
export function ShopSkeleton() {
  return (
    <Busy>
      <div className="h-[130px] bg-[linear-gradient(100deg,#f1e1f7,#e0bdee_55%,#c48ad9)]" />
      <div className="container-ff flex gap-2.5 pt-5">
        {Array.from({ length: 4 }, (_, i) => <Bone key={i} className="h-12 w-32 flex-none rounded-full" />)}
      </div>
      <div className="container-ff grid grid-cols-[240px_1fr] gap-[26px] pb-[50px] pt-[26px] max-[900px]:grid-cols-1">
        <Bone className="h-[420px] rounded-[14px] max-[900px]:hidden" />
        <CardsSkeleton count={9} className="!grid-cols-3 max-[760px]:!grid-cols-2" />
      </div>
    </Busy>
  );
}

/* One product: gallery on the left, details on the right. */
export function ProductSkeleton() {
  return (
    <Busy className="container-ff">
      <Bone className="my-5 h-4 w-60" />
      <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-8 max-[900px]:grid-cols-1">
        <Bone className="aspect-[4/3] rounded-2xl" />
        <div>
          <Bone className="h-8 w-3/4" />
          <Bone className="mt-3 h-5 w-1/3" />
          <Bone className="mt-6 h-9 w-40" />
          <Bone className="mt-6 h-20 w-full" />
          <Bone className="mt-6 h-12 w-full rounded-xl" />
        </div>
      </div>
      <CardsSkeleton count={4} className="mt-12 pb-14" />
    </Busy>
  );
}

/* Cart, checkout, tracking, account: a heading and a panel with a summary beside it. */
export function PanelsSkeleton() {
  return (
    <Busy className="container-ff pb-14 pt-8">
      <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-[26px] max-[900px]:grid-cols-1">
        <div className="rounded-[20px] bg-card p-[22px] shadow-card">
          <Bone className="h-6 w-48" />
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="mt-5 flex items-center gap-4">
              <Bone className="h-[72px] w-[84px] flex-none" />
              <div className="flex-1">
                <Bone className="h-4 w-2/3" />
                <Bone className="mt-2 h-3.5 w-1/3" />
                <Bone className="mt-3 h-8 w-28" />
              </div>
            </div>
          ))}
        </div>
        <div className="rounded-[20px] bg-card p-[22px] shadow-card max-[900px]:hidden">
          <Bone className="h-5 w-36" />
          <Bone className="mt-5 h-4 w-full" />
          <Bone className="mt-3 h-6 w-full" />
          <Bone className="mt-6 h-12 w-full rounded-xl" />
        </div>
      </div>
    </Busy>
  );
}

/* The admin area: sidebar, heading and stat tiles. */
export function AdminSkeleton() {
  return (
    <Busy className="flex min-h-screen bg-cream max-[900px]:flex-col">
      <div className="w-[240px] flex-none bg-brand-900 max-[900px]:h-16 max-[900px]:w-full" />
      <div className="flex-1">
        <div className="h-[70px] border-b border-line bg-white" />
        <div className="grid grid-cols-4 gap-4 p-7 max-[1180px]:grid-cols-2 max-sm:p-4">
          {Array.from({ length: 4 }, (_, i) => <Bone key={i} className="h-[120px] rounded-2xl" />)}
        </div>
        <Bone className="mx-7 h-64 rounded-2xl max-sm:mx-4" />
      </div>
    </Busy>
  );
}
