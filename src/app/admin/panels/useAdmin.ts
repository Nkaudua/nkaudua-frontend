'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminRequest } from '../actions';

export type Obj = Record<string, unknown>;

/* Loose readers for API replies: the first key that holds a value of the right kind. */
export const str = (o: unknown, ...keys: string[]) => {
  for (const k of keys) {
    const v = (o as Obj | null)?.[k];
    if (typeof v === 'string' && v) return v;
  }
  return '';
};
export const num = (o: unknown, ...keys: string[]) => {
  for (const k of keys) {
    const v = (o as Obj | null)?.[k];
    if (typeof v === 'number') return v;
  }
  return 0;
};
export const list = (v: unknown): Obj[] => (Array.isArray(v) ? (v as Obj[]) : []);

export const when = (iso: string) => (iso ? new Date(iso).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Lagos' }) : '');

export function useAdminGet<T = Obj>(path: string | null) {
  const [state, setState] = useState<{ data: T | null; error: string; expired: boolean; loading: boolean }>({ data: null, error: '', expired: false, loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!path) return;
    let live = true;
    setState((s) => ({ ...s, loading: true }));
    adminRequest('GET', path)
      .then((r) => live && setState(r.ok ? { data: r.data as T, error: '', expired: false, loading: false } : { data: null, error: r.error, expired: Boolean(r.expired), loading: false }))
      .catch(() => live && setState({ data: null, error: 'No connection. Try again.', expired: false, loading: false }));
    return () => {
      live = false;
    };
  }, [path, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
