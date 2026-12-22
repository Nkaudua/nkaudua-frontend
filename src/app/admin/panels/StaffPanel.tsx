'use client';

import { useState } from 'react';
import { adminRequest } from '../actions';
import { Empty, Note, input } from './ui';
import { str, useAdminGet, type Obj } from './useAdmin';

type Person = { email: string; role: string };

/* The reply is {staff: [{email, role, ...}]}; older replies may be a bare list of emails. */
function people(data: Obj | null): Person[] {
  const found = Array.isArray(data) ? data : Object.values(data ?? {}).find(Array.isArray);
  return ((found as unknown[]) ?? [])
    .map((x) => ({ email: typeof x === 'string' ? x : str(x, 'email'), role: typeof x === 'string' ? 'admin' : str(x, 'role') || 'admin' }))
    .filter((p) => p.email);
}

const ROLES = [{ id: 'admin', label: 'Admin' }, { id: 'super_admin', label: 'Super admin' }];

export default function StaffPanel() {
  const { data, error, expired, loading, reload } = useAdminGet<Obj>('/admin/staff');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('admin');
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
    const note = (res.data as Obj | null)?.note;
    if (typeof note === 'string' && note) setNotice(note);
    reload();
    return true;
  };

  return (
    <>
      <form
        className="mb-4 flex flex-wrap gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await run('POST', '/admin/staff', { email: email.trim().toLowerCase(), role })) {
            setEmail('');
          }
        }}
      >
        <input type="email" required aria-label="New admin email" placeholder="helper@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className={`${input} min-w-[260px] flex-1`} />
        <select aria-label="Role" value={role} onChange={(e) => setRole(e.target.value)} className={input}>
          {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
        </select>
        <button className="btn-green" disabled={busy}>Add staff</button>
      </form>
      {notice && <p role="status" className="mb-3 rounded-[20px] bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800">{notice}</p>}
      {problem && <p role="alert" className="mb-3 rounded-[20px] bg-accent-100 px-4 py-3 text-sm font-semibold">{problem}</p>}
      <Note error={error} expired={expired} />
      {loading && !data ? <p className="text-muted">Loading...</p> : !people(data).length ? <Empty>No staff listed.</Empty> : (
        <ul className="space-y-2">
          {people(data).map((p) => (
            <li key={p.email} className="flex flex-wrap items-center justify-between gap-3 rounded-[26px] bg-white p-4 shadow-[0_6px_24px_-12px_rgba(60,4,81,0.18)]">
              <span className="min-w-0">
                <span className="block break-all font-semibold">{p.email}</span>
                <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${p.role === 'super_admin' ? 'bg-brand-700 text-white' : 'bg-brand-50 text-brand-800'}`}>{p.role === 'super_admin' ? 'Super admin' : 'Admin'}</span>
              </span>
              <span className="flex items-center gap-3">
                <select
                  aria-label={`Role of ${p.email}`}
                  value={p.role}
                  disabled={busy}
                  onChange={(e) => e.target.value !== p.role && window.confirm(`Make ${p.email} ${e.target.value === 'super_admin' ? 'a super admin' : 'an admin'}?`) && run('POST', '/admin/staff', { email: p.email, role: e.target.value })}
                  className={input}
                >
                  {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                </select>
                <button className="text-sm font-bold text-danger disabled:opacity-50" disabled={busy} onClick={() => window.confirm(`Remove ${p.email} from staff? This takes effect within 12 hours.`) && run('DELETE', `/admin/staff/${encodeURIComponent(p.email)}`)}>Remove</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-sm text-muted">You cannot remove yourself, change your own role, or remove the last super admin.</p>
    </>
  );
}
