'use client';

import EmailCodeForm from '@/components/EmailCodeForm';
import Logo from '@/components/Logo';
import { login } from '../actions';

export default function LoginForm() {
  return (
    <main className="grid min-h-screen place-items-center bg-cream px-4 py-10">
      <div className="w-full max-w-sm text-center">
        <Logo size="lg" />
        <div className="mt-6">
          <EmailCodeForm action={login} title="Admin sign in" />
        </div>
      </div>
    </main>
  );
}
