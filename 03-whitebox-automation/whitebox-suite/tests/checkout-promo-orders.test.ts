import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { makeDb, jsonReq, activePromo, Call } from './helpers';

const state: { db: ReturnType<typeof makeDb> } = { db: makeDb() };
const telegram = vi.fn(async () => {});
const backup = vi.fn(async () => {});

vi.mock('@/lib/supabase', () => ({
  getSupabaseAdmin: () => state.db.client,
  sendAdminTelegramNotification: (...a: unknown[]) => telegram(...(a as [])),
  saveOrderItemsBackup: (...a: unknown[]) => backup(...(a as [])),
  buildProductDeliveryItems: async () => [],
  getOrderItemsBackup: async () => [],
}));
vi.mock('@/lib/email', () => ({ sendProductDeliveryEmail: async () => {} }));

import { POST as checkout } from '@/app/api/checkout/route';
import { POST as validatePromo } from '@/app/api/promo/validate/route';
import { GET as getOrder } from '@/app/api/orders/[invoice]/route';
import { calculatePromoDiscount } from '@/lib/doku';

const PRODUCT = { id: 'prod-1', title: 'Template Excel UMKM', price: 29000, is_active: true, file_path: 'f.xlsx' };

function setup(opts: { products?: unknown[]; promo?: unknown; orderErr?: boolean } = {}) {
  state.db = makeDb({
    products: () => ({ data: opts.products ?? [PRODUCT], error: null }),
    promo_codes: () => ({ data: opts.promo ?? null, error: null }),
    orders: (c: Call) =>
      c.op === 'insert'
        ? opts.orderErr
          ? { data: null, error: { message: 'insert failed' } }
          : { data: { id: 'ord-1', ...(c.payload as object) }, error: null }
        : undefined,
  });
}
const post = (body: unknown) => checkout(jsonReq('http://x/api/checkout', body));
const body = (email = 'budi@gmail.com', items: unknown = [{ product_id: 'prod-1', quantity: 1 }], promo?: string) => ({
  customer_email: email, items, promo_code: promo,
});

beforeEach(() => {
  vi.stubEnv('DOKU_SIMULATION_MODE', 'true');
  telegram.mockClear(); backup.mockClear();
  setup();
});
afterEach(() => vi.unstubAllEnvs());

describe('WB-CHK checkout: email validation (validateEmailFormat branches)', () => {
  it.each([
    ['', 'wajib diisi'],
    ['a b@c.com', 'spasi'],
    ['abc.com', '@'],
    ['a@@b.com', '@'],
    ['@b.com', 'sebelum tanda'],
    ['a@bcom', 'domain'],
    ['a@.com', 'domain'],
    ['a@b.', 'domain'],
    ['a@-b.com', 'domain'],
    ['a@b.com-', 'domain'],
    ['a@b..com', 'domain'],
    ['a@b.c', 'Akhiran'],
  ])('WB-50 rejects "%s"', async (email, frag) => {
    const res = await post(body(email));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toContain(frag);
  });
  it('WB-51 accepts valid, trims + lowercases', async () => {
    const res = await post(body('  Budi@Gmail.COM '));
    expect(res.status).toBe(200);
    expect((await res.json()).order.customer_email).toBe('budi@gmail.com');
  });
  it('WB-52 accepts co.id domain', async () => {
    expect((await post(body('a@kampus.ac.id'))).status).toBe(200);
  });
});

describe('WB-CHK checkout: cart, pricing, promo', () => {
  it('WB-53 empty cart -> 400', async () => expect((await post(body('a@b.com', []))).status).toBe(400));
  it('WB-54 items not an array -> 400', async () => expect((await post(body('a@b.com', 'x'))).status).toBe(400));
  it('WB-55 unknown product (DB returns none) -> 400', async () => {
    setup({ products: [] });
    expect((await post(body())).status).toBe(400);
  });
  it('WB-56 item referencing product not returned by DB is skipped -> 400 when none valid', async () => {
    const res = await post(body('a@b.com', [{ product_id: 'ghost', quantity: 1 }]));
    expect(res.status).toBe(400);
  });
  it('WB-57 subtotal = price x qty; quantity <=0 coerced to 1', async () => {
    const r1 = (await (await post(body('a@b.com', [{ product_id: 'prod-1', quantity: 3 }]))).json()).order;
    expect(r1.subtotal_amount).toBe(87000);
    const r2 = (await (await post(body('a@b.com', [{ product_id: 'prod-1', quantity: -4 }]))).json()).order;
    expect(r2.subtotal_amount).toBe(29000);
  });
  it('WB-58 valid promo applied, capped at max_discount_amount', async () => {
    setup({ promo: activePromo({ discount_percent: 50, max_discount_amount: 5000 }) });
    const o = (await (await post(body('a@b.com', undefined, 'hemat20'))).json()).order;
    expect(o.discount_amount).toBe(5000);
    expect(o.final_amount).toBe(24000);
  });
  it('WB-59 expired promo ignored silently (no discount, still 200)', async () => {
    setup({ promo: activePromo({ expires_at: '2021-01-01T00:00:00Z' }) });
    const res = await post(body('a@b.com', undefined, 'HEMAT20'));
    expect(res.status).toBe(200);
    expect((await res.json()).order.discount_amount).toBe(0);
  });
  it('WB-60 100% promo -> free order (Rp0) marked PAID directly', async () => {
    setup({ products: [{ ...PRODUCT, price: 5000 }], promo: activePromo({ discount_percent: 100, max_discount_amount: 999999 }) });
    const o = (await (await post(body('a@b.com', undefined, 'HEMAT20'))).json()).order;
    expect(o.final_amount).toBe(0);
    expect(o.payment_status).toBe('PAID');
  });
  it('WB-61 invoice format INV-<ms>-<3 digits>', async () => {
    expect((await (await post(body())).json()).order.invoice_number).toMatch(/^INV-\d{13}-\d{3}$/);
  });
  it('WB-62 order starts PENDING; admin Telegram notified; backup saved', async () => {
    const res = await (await post(body())).json();
    expect(res.order.payment_status).toBe('PENDING');
    expect(res.simulation_mode).toBe(true);
    expect(telegram).toHaveBeenCalledTimes(1);
    expect(backup).toHaveBeenCalledTimes(1);
  });
  it('WB-63 DB insert failure -> 500', async () => {
    setup({ orderErr: true });
    const res = await post(body());
    expect(res.status).toBe(500);
  });
  it('WB-64 malformed JSON body -> 500 handled (no crash)', async () => {
    const res = await checkout(jsonReq('http://x/api/checkout', '{bad'));
    expect(res.status).toBeGreaterThanOrEqual(400);
  });
});

describe('DEF-CHK defects exposed by expected-behaviour tests (these FAIL on current code)', () => {
  it('DEF-01 non-integer quantity (1.0001) must be rejected/rounded (final_amount must be integer, DB column is INTEGER)', async () => {
    const o = (await (await post(body('a@b.com', [{ product_id: 'prod-1', quantity: 1.0001 }]))).json()).order;
    expect(Number.isInteger(o.final_amount)).toBe(true);
  });
  it('DEF-02 absurd quantity must be bounded (e.g. <= 100)', async () => {
    const res = await post(body('a@b.com', [{ product_id: 'prod-1', quantity: 1e12 }]));
    expect(res.status).toBe(400);
  });
  it('DEF-03 order_items insert columns must exist in supabase/schema.sql', async () => {
    await post(body());
    const ins = state.db.calls.find((c) => c.table === 'order_items' && c.op === 'insert');
    const sql = fs.readFileSync(path.resolve(__dirname, '../supabase/schema.sql'), 'utf8');
    const block = sql.split('CREATE TABLE IF NOT EXISTS public.order_items')[1].split(');')[0];
    const cols = [...block.matchAll(/^\s{2}(\w+)\s/gm)].map((m) => m[1]);
    const used = Object.keys((ins!.payload as Record<string, unknown>[])[0]);
    const missing = used.filter((k) => !cols.includes(k));
    expect(missing).toEqual([]);
  });
  it('DEF-04 checkout must persist promo_code_used (column exists in schema)', async () => {
    setup({ promo: activePromo() });
    await post(body('a@b.com', undefined, 'HEMAT20'));
    const ins = state.db.calls.find((c) => c.table === 'orders' && c.op === 'insert')!;
    expect(Object.keys(ins.payload as object)).toContain('promo_code_used');
  });
  it('DEF-05 discount in checkout must equal discount shown by /api/promo/validate (same rounding)', async () => {
    const promo = activePromo({ discount_percent: 15, max_discount_amount: 99999 });
    setup({ products: [{ ...PRODUCT, price: 19999 }], promo });
    const charged = (await (await post(body('a@b.com', undefined, 'HEMAT20'))).json()).order.discount_amount;
    const shown = calculatePromoDiscount(19999, 15, 99999).discountAmount;
    expect(charged).toBe(shown);
  });
  it('DEF-06 max_discount_amount = 0 must behave identically in checkout and validate', async () => {
    const promo = activePromo({ max_discount_amount: 0 });
    setup({ promo });
    const charged = (await (await post(body('a@b.com', undefined, 'HEMAT20'))).json()).order.discount_amount;
    const shown = calculatePromoDiscount(29000, 20, 0).discountAmount;
    expect(charged).toBe(shown);
  });
  it('DEF-07 upstream payment-gateway error text must not be leaked to the client', async () => {
    vi.stubEnv('DOKU_SIMULATION_MODE', 'false');
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, text: async () => 'SECRET-UPSTREAM-DETAIL' })));
    const res = await post(body());
    vi.unstubAllGlobals();
    expect(JSON.stringify(await res.json())).not.toContain('SECRET-UPSTREAM-DETAIL');
  });
});

describe('WB-PROMO /api/promo/validate', () => {
  const v = (b: unknown) => validatePromo(jsonReq('http://x/api/promo/validate', b));
  it('WB-70 empty code -> valid:false with message', async () => { const j = await (await v({ code: ' ', subtotal: 1000 })).json(); expect(j.valid).toBe(false); expect(j.message).toMatch(/Masukkan kode/); });
  it('WB-71 subtotal 0 / negative -> clamped to 0', async () => {
    setup({ promo: null });
    expect((await (await v({ code: 'A', subtotal: 0 })).json()).valid).toBe(false);
    expect((await (await v({ code: 'A', subtotal: -5 })).json()).final_amount).toBe(0);
  });
  it('WB-72 unknown code -> valid:false', async () => {
    setup({ promo: null });
    const res = await v({ code: 'nope', subtotal: 10000 });
    expect((await res.json()).valid).toBe(false);
  });
  it('WB-73 valid code (lower-case input) -> 200 with discount', async () => {
    setup({ promo: activePromo() });
    const res = await v({ code: 'hemat20', subtotal: 30000 });
    expect(res.status).toBe(200);
    expect((await res.json()).discount_amount).toBe(6000);
    expect(state.db.calls[0].filters).toContainEqual(['code', 'HEMAT20']);
  });
  it('WB-74 DB error -> valid:false (tidak ditemukan)', async () => {
    state.db = makeDb({ promo_codes: () => ({ data: null, error: { message: 'x' } }) });
    expect((await (await v({ code: 'A', subtotal: 1000 })).json()).valid).toBe(false);
  });
  it('WB-75 malformed JSON -> 500 JSON error body', async () => {
    const res = await validatePromo(jsonReq('http://x', '{bad'));
    expect(res.status).toBe(500);
  });
  it('DEF-08 non-numeric subtotal ("abc") must not produce NaN', async () => {
    setup({ promo: activePromo() });
    const j = await (await v({ code: 'HEMAT20', subtotal: 'abc' })).json();
    expect(Number.isNaN(j.final_amount)).toBe(false);
  });
});

describe('WB-ORD /api/orders/[invoice]', () => {
  const get = (inv: string) => getOrder(new Request('http://x'), { params: Promise.resolve({ invoice: inv }) });
  const order = (o = {}) => ({
    id: 'o1', invoice_number: 'INV-1', customer_email: 'budi@gmail.com', payment_status: 'PENDING',
    qris_expires_at: new Date(Date.now() + 3600e3).toISOString(), ...o,
  });
  it('WB-80 not found -> 404', async () => {
    state.db = makeDb({ orders: () => ({ data: null, error: null }) });
    expect((await get('x')).status).toBe(404);
  });
  it('WB-81 PENDING and not yet expired stays PENDING', async () => {
    state.db = makeDb({ orders: () => ({ data: order(), error: null }) });
    expect((await (await get('INV-1')).json()).order.payment_status).toBe('PENDING');
    expect(state.db.calls.some((c) => c.op === 'update')).toBe(false);
  });
  it('WB-82 PENDING past qris_expires_at stays PENDING in simulation mode (status comes from DOKU, not local expiry)', async () => {
    state.db = makeDb({ orders: () => ({ data: order({ qris_expires_at: '2020-01-01T00:00:00Z' }), error: null }) });
    vi.stubEnv('DOKU_SIMULATION_MODE', 'true');
    expect((await (await get('INV-1')).json()).order.payment_status).toBe('PENDING');
  });
  it('WB-83 PAID past expiry stays PAID', async () => {
    state.db = makeDb({ orders: () => ({ data: order({ payment_status: 'PAID', qris_expires_at: '2020-01-01T00:00:00Z' }), error: null }) });
    expect((await (await get('INV-1')).json()).order.payment_status).toBe('PAID');
  });
  it('DEF-09 public order lookup must not expose full customer e-mail (PII; invoice ids are guessable)', async () => {
    state.db = makeDb({ orders: () => ({ data: order(), error: null }) });
    const json = JSON.stringify(await (await get('INV-1')).json());
    expect(json).not.toContain('budi@gmail.com');
  });
});
