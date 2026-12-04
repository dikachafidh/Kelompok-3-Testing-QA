import { vi } from 'vitest';

export interface Call {
  table: string;
  op: 'select' | 'insert' | 'update' | 'delete';
  filters: [string, unknown][];
  payload?: unknown;
  single: boolean;
}
type Responder = (c: Call) => { data: unknown; error: unknown } | undefined;

/** Fake Supabase client: chainable query builder that records every call. */
export function makeDb(responders: Record<string, Responder> = {}) {
  const calls: Call[] = [];
  const resolve = (c: Call) => {
    calls.push(c);
    return Promise.resolve(
      responders[c.table]?.(c) ?? { data: null, error: null }
    );
  };
  const from = (table: string) => {
    const st: Call = { table, op: 'select', filters: [], single: false };
    const b: Record<string, unknown> = {};
    b.select = () => b;
    b.insert = (p: unknown) => ((st.op = 'insert'), (st.payload = p), b);
    b.update = (p: unknown) => ((st.op = 'update'), (st.payload = p), b);
    b.delete = () => ((st.op = 'delete'), b);
    b.in = (k: string, v: unknown) => (st.filters.push([k, v]), b);
    b.eq = (k: string, v: unknown) => (st.filters.push([k, v]), b);
    b.maybeSingle = () => ((st.single = true), resolve(st));
    b.single = () => ((st.single = true), resolve(st));
    b.then = (ok: (v: unknown) => unknown, bad: (e: unknown) => unknown) =>
      resolve(st).then(ok, bad);
    return b;
  };
  return {
    calls,
    client: {
      from,
      auth: {
        getUser: vi.fn(async (t: string) =>
          t === 'valid-admin-token'
            ? { data: { user: { id: 'u1' } }, error: null }
            : { data: { user: null }, error: new Error('bad token') }
        ),
      },
    },
  };
}

export const jsonReq = (url: string, body: unknown, init: RequestInit = {}) =>
  new Request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

export const activePromo = (over: Record<string, unknown> = {}) => ({
  id: 'p1',
  code: 'HEMAT20',
  discount_percent: 20,
  max_discount_amount: 10000,
  starts_at: '2020-01-01T00:00:00Z',
  expires_at: '2099-01-01T00:00:00Z',
  is_active: true,
  created_at: '2020-01-01T00:00:00Z',
  ...over,
});
