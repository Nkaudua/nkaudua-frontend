/* The NkauDua backend. Called from our server only, so the browser needs no CORS access. */
const BASE = process.env.API_URL || 'https://api.nkaudua.com';

type Options = { method?: string; body?: unknown; token?: string; revalidate?: number; headers?: Record<string, string>; raw?: ArrayBuffer };
export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string; retryAfter?: number; details: Record<string, unknown> };

export async function api<T>(path: string, { method = 'GET', body, token, revalidate, headers, raw }: Options = {}): Promise<ApiResult<T>> {
  try {
    const res = await fetch(BASE + path, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
      body: raw ?? (body ? JSON.stringify(body) : undefined),
      signal: AbortSignal.timeout(10_000),
      ...(revalidate ? { next: { revalidate } } : { cache: 'no-store' as const }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return { ok: true, data: data as T };
    return { ok: false, status: res.status, error: data.error ?? 'Something went wrong.', retryAfter: data.retryAfterSeconds, details: data };
  } catch (error) {
    console.error(`API ${method} ${path} failed`, error);
    return { ok: false, status: 0, error: 'Could not reach the server. Try again.', details: {} };
  }
}
