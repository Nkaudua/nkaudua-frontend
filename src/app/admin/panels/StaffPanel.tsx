'use client';

import { useState } from 'react';
import { adminRequest } from '../actions';
import { Empty, Note, input } from './ui';
import { str, useAdminGet, type Obj } from './useAdmin';

/* The reply may be {staff: [...]}, {admins: [...]} or a bare list, of emails or objects. */
function emails(data: Obj | null): string[] {
  const found = Array.isArray(data) ? data : Object.values(data ?? {}).find(Array.isArray);
  return ((found as unknown[]) ?? []).map((x) => (typeof x === 'string' ? x : str(x, 'email'))).filter(Boolean);
}

export default function StaffPanel() {
  const { data, error, expired, loading, reload } = useAdminGet<Obj>('/admin/staff');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [notice, setNotice] = useState('');

  const run = async (method: 'POST' | 'DELETE', path: string, body?: unknown) => {
    setBusy(true);
    setProblem('');
    setNotice('');
    const res = await adminRequest(method, path, body).catch(() => ({ ok: false as const, error: 'No connection. Try again.' }));
    setBusy(false);
    if (!res.ok) return setProblem(res.error);
    reload();
    return true;
  };

  return (
    <>
      <form
        className="mb-4 flex flex-wrap gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await run('POST', '/admin/staff', { email: email.trim().toLowerCase() })) {
            setNotice(`${email.trim()} will be an admin the next time they sign in.`);
            setEmail('');
          }
        }}
      >
        <input type="email" required aria-label="New admin email" placeholder="helper@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className={`${input} min-w-[260px] flex-1`} />
        <button className="btn-green" disabled={busy}>Add admin</button>
      </form>
      {notice && <p role="status" className="mb-3 rounded-[20px] bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800">{notice}</p>}
      {problem && <p role="alert" className="mb-3 rounded-[20px] bg-accent-100 px-4 py-3 text-sm font-semibold">{problem}</p>}
      <Note error={error} expired={expired} />
      {loading && !data ? <p className="text-muted">Loading...</p> : !emails(data).length ? <Empty>No admins listed.</Empty> : (
        <ul className="space-y-2">
          {emails(data).map((e) => (
            <li key={e} className="flex items-center justify-between gap-3 rounded-[26px] bg-white p-4 shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">
              <span className="break-all font-semibold">{e}</span>
              <button className="text-sm font-bold text-danger disabled:opacity-50" disabled={busy} onClick={() => window.confirm(`Remove ${e} as an admin? This takes effect within 12 hours.`) && run('DELETE', `/admin/staff/${encodeURIComponent(e)}`)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-sm text-muted">You cannot remove yourself or the last admin.</p>
    </>
  );
}
