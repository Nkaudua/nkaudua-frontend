import type { Metadata } from 'next';
import TopBar from '../TopBar';
import MarketListView from './MarketListView';

export const metadata: Metadata = { title: 'Market List' };

export default function MarketListPage() {
  return (
    <>
      <TopBar />
      <div className="relative -mt-8 rounded-t-[28px] bg-white pt-6 md:-mt-10 md:pt-10">
        <div className="mx-auto max-w-[1200px] px-4 pb-10 md:px-8">
          <MarketListView />
        </div>
      </div>
    </>
  );
}
