'use client';

import { Crown } from 'lucide-react';
import { superLogin } from '../../admin/actions';
import EmailCodeForm from '@/components/EmailCodeForm';
import Logo from '@/components/Logo';

export default function LoginForm() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#ece8f0] px-4 py-10">
      <div className="w-full max-w-sm text-center">
        <Logo size="lg" />
        <p className="mx-auto mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-700 px-3.5 py-1 text-xs font-bold text-white"><Crown size={13} /> Super Admin</p>
        <div className="mt-5">
          <EmailCodeForm action={superLogin} title="Super admin sign in" />
        </div>
      </div>
    </main>
  );
}
