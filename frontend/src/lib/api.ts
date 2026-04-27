/**
 * Thin fetch wrapper. All calls hit /api/* which Vite proxies to the FastAPI
 * backend on :8000 in development.
 */

const BASE = '/api';

type Init = Omit<RequestInit, 'body'> & { body?: unknown };

async function request<T>(path: string, init: Init = {}): Promise<T> {
  const token = localStorage.getItem('tradeio.token');
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  get:  <T>(p: string) => request<T>(p),
  post: <T>(p: string, body?: unknown) => request<T>(p, { method: 'POST', body }),
  put:  <T>(p: string, body?: unknown) => request<T>(p, { method: 'PUT', body }),
  del:  <T>(p: string) => request<T>(p, { method: 'DELETE' }),
};
