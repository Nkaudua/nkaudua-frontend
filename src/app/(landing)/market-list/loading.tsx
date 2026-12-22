import { Bone } from '@/components/Skeleton';

export default function Loading() {
  return (
    <div role="status" aria-busy="true" className="mx-auto max-w-[1200px] space-y-4 px-4 py-8 md:px-8">
      <span className="sr-only">Loading...</span>
      <Bone className="h-8 w-56" />
      <Bone className="h-12 w-full rounded-[14px]" />
      {Array.from({ length: 5 }, (_, i) => <Bone key={i} className="h-14 w-full" />)}
    </div>
  );
}
