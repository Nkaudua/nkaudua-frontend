import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { customerLogin } from './actions';
import EmailCodeForm from '@/components/EmailCodeForm';
import Logo from '@/components/Logo';
import Splash from '@/components/Splash';
import { getUser } from '@/lib/admin-auth';

export const metadata: Metadata = { title: 'Log In', robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getUser()) redirect('/');
  return (
    <main className="flex min-h-screen flex-col bg-[#f0eef3]">
      <Splash />
      <div className="mx-auto flex w-full max-w-[980px] flex-1 items-center justify-between gap-10 px-5 py-10 max-md:flex-col max-md:justify-center max-md:gap-6">
        <div className="max-w-[460px] max-md:text-center">
          <Logo size="lg" />
          <p className="mt-4 text-[26px] font-semibold leading-tight text-ink max-md:hidden">Fresh chicken and market runs, delivered to your door.</p>
        </div>
        <div className="w-full max-w-[400px] flex-none max-md:max-w-[360px]">
          <EmailCodeForm
            action={customerLogin}
            title="Log in to Ñkaudua"
            next={next}
            register
            below={<>Just want to look around? <a href="/guest" className="font-bold text-brand-700">Continue as guest</a></>}
          />
        </div>
      </div>
      <footer className="pb-6 text-center text-[13px] text-muted">
        <nav aria-label="Help" className="mb-2 flex justify-center gap-5">
          <Link href="/track" className="hover:text-ink">Track Order</Link>
          <Link href="/#contact" className="hover:text-ink">Help</Link>
          <Link href="/" className="hover:text-ink">Home</Link>
        </nav>
        © 2026 Ñkaudua
      </footer>
    </main>
  );
}
