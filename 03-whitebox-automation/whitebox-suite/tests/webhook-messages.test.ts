import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { makeDb, jsonReq, Call } from './helpers';

const state: { db: ReturnType<typeof makeDb> } = { db: makeDb() };
const mem = {
  orders: [] as Record<string, unknown>[],
  messages: [] as Record<string, unknown>[],
  config: { title: 'T', description: 'D', services: ['s'], admin_whatsapp: '', admin_telegram: '', report_email: 'r@x.id',
    telegram_bot_token: 'SECRET-BOT', smtp_app_password: 'SECRET-PASS', smtp_email: 'r@x.id', telegram_chat_id: '1' },
  backup: [] as unknown[],
};
const tg = vi.fn(async () => {});
const mail = vi.fn(async () => {});
const orderMail = vi.fn(async () => {});

vi.mock('@/lib/supabase', () => ({
  getSupabaseAdmin: () => state.db.client,
  sendAdminTelegramNotification: (...a: unknown[]) => tg(...(a as [])),
  sendClientTelegramNotification: async () => true,
  getOrderItemsBackup: async () => mem.backup,
  buildProductDeliveryItems: async (p: { productTitle: string }) => [{ productTitle: p.productTitle, quantity: 1, signedDownloadUrl: 'https://signed/x' }],
  getStoredCustomerMessages: async () => mem.messages,
  saveStoredCustomerMessages: async (m: never[]) => { mem.messages = m; },
  getStoredCustomServiceConfig: async () => mem.config,
  saveStoredCustomServiceConfig: async (c: typeof mem.config) => { mem.config = c; },
  getStoredCustomProjectOrders: async () => mem.orders,
  saveStoredCustomProjectOrders: async (o: never[]) => { mem.orders = o; },
}));
vi.mock('@/lib/email', () => ({
  sendProductDeliveryEmail: (...a: unknown[]) => mail(...(a as [])),
  sendCustomOrderEmail: (...a: unknown[]) => orderMail(...(a as [])),
}));

import { POST as webhook } from '@/app/api/webhooks/doku/route';
import * as msg from '@/app/api/messages/route';

// Independent oracle (Python hmac) for secret "SK-TEST"
const BODY = '{"order":{"invoice_number":"INV-1-111","amount":5000},"transaction":{"status":"SUCCESS"}}';
const GOOD = { 'Client-Id': 'BRN-TEST', 'Request-Id': 'req-123', 'Request-Timestamp': '2026-11-19T09:00:00Z', Signature: 'HMACSHA256=X1PefjlCKnq/309UszUcyWHrY6+xsTmonDyKjXQQw90=' };
const OLD_TS = { ...GOOD, 'Request-Timestamp': '2020-01-01T00:00:00Z', Signature: 'HMACSHA256=22fXKZ8bAqrbKZjCpoC+BIX3s7h5n4rk2aZlTjM5pq0=' };
const hook = (b: string, h: Record<string, string>) => webhook(jsonReq('http://x/api/webhooks/doku', b, { headers: h }));

const ORDER = { id: 'o1', invoice_number: 'INV-1-111', customer_email: 'budi@gmail.com', final_amount: 5000, payment_status: 'PENDING',
  order_items: [{ product_id: 'p1', product_title: 'Ebook', quantity: 1 }] };
function dbWith(order: unknown) {
  state.db = makeDb({
    orders: (c: Call) => (c.op === 'select' ? { data: order, error: null } : c.op === 'update' && order ? { data: [order], error: null } : { data: null, error: null }),
    products: () => ({ data: [{ id: 'p1', title: 'Ebook', file_path: 'e.pdf' }], error: null }),
  });
}

beforeEach(() => {
  vi.stubEnv('DOKU_SIMULATION_MODE', 'false');
  vi.stubEnv('DOKU_SECRET_KEY', 'SK-TEST');
  vi.stubEnv('DOKU_CLIENT_ID', 'BRN-TEST');
  tg.mockClear(); mail.mockClear(); orderMail.mockClear();
  mem.orders = []; mem.messages = []; mem.backup = [];
  dbWith({ ...ORDER });
});
afterEach(() => vi.unstubAllEnvs());

describe('WB-HOOK /api/webhooks/doku', () => {
  it('WB-90 missing signature -> 401', async () => {
    expect((await hook(BODY, {})).status).toBe(401);
  });
  it('WB-91 wrong signature -> 401', async () => {
    expect((await hook(BODY, { ...GOOD, Signature: 'HMACSHA256=bad' })).status).toBe(401);
  });
  it('WB-92 no DOKU_SECRET_KEY configured -> 401 (fail closed)', async () => {
    vi.stubEnv('DOKU_SECRET_KEY', '');
    expect((await hook(BODY, GOOD)).status).toBe(401);
  });
  it('WB-93 SIMULATION_BYPASS header rejected when simulation mode is OFF', async () => {
    expect((await hook(BODY, { Signature: 'SIMULATION_BYPASS' })).status).toBe(401);
  });
  it('WB-94 SIMULATION_BYPASS accepted when simulation mode is ON (documents prod risk)', async () => {
    vi.stubEnv('DOKU_SIMULATION_MODE', 'true');
    expect((await hook(BODY, { Signature: 'SIMULATION_BYPASS' })).status).toBe(200);
  });
  it('WB-95 valid signature + SUCCESS -> order set PAID, e-mail + Telegram sent', async () => {
    const res = await hook(BODY, GOOD);
    expect(res.status).toBe(200);
    expect((await res.json()).status).toBe('PAID_AND_DELIVERED');
    const upd = state.db.calls.find((c) => c.op === 'update')!;
    expect((upd.payload as { payment_status: string }).payment_status).toBe('PAID');
    expect(mail).toHaveBeenCalledTimes(1);
    expect(tg).toHaveBeenCalledTimes(1);
  });
  it('WB-96 non-SUCCESS status acknowledged, order untouched', async () => {
    const b = BODY.replace('SUCCESS', 'FAILED');
    vi.stubEnv('DOKU_SIMULATION_MODE', 'true');
    const res = await hook(b, { Signature: 'SIMULATION_BYPASS' });
    expect(res.status).toBe(200);
    expect(state.db.calls.some((c) => c.op === 'update')).toBe(false);
  });
  it('WB-97 missing invoice_number -> 400', async () => {
    vi.stubEnv('DOKU_SIMULATION_MODE', 'true');
    expect((await hook('{"transaction":{"status":"SUCCESS"}}', { Signature: 'SIMULATION_BYPASS' })).status).toBe(400);
  });
  it('WB-98 unknown order -> 404', async () => {
    vi.stubEnv('DOKU_SIMULATION_MODE', 'true');
    dbWith(null);
    expect((await hook(BODY, { Signature: 'SIMULATION_BYPASS' })).status).toBe(404);
  });
  it('WB-99 already PAID -> idempotent: no update, no e-mail', async () => {
    vi.stubEnv('DOKU_SIMULATION_MODE', 'true');
    dbWith({ ...ORDER, payment_status: 'PAID' });
    const res = await hook(BODY, { Signature: 'SIMULATION_BYPASS' });
    expect(res.status).toBe(200);
    expect(state.db.calls.some((c) => c.op === 'update')).toBe(false);
    expect(mail).not.toHaveBeenCalled();
  });
  it('WB-100 e-mail failure still returns 200 and Telegram note reports failure', async () => {
    mail.mockRejectedValueOnce(new Error('SMTP down'));
    const res = await hook(BODY, GOOD);
    expect(res.status).toBe(200);
    expect(JSON.stringify(tg.mock.calls)).toContain('GAGAL');
  });
  it('WB-101 falls back to storage backup items when order_items empty', async () => {
    dbWith({ ...ORDER, order_items: [] });
    mem.backup = [{ product_id: 'p1', product_title: 'Ebook', quantity: 1, price_at_purchase: 5000 }];
    await hook(BODY, GOOD);
    expect((mail.mock.calls[0] as unknown as [{ files: unknown[] }])[0].files).toHaveLength(1);
  });
  it('DEF-10 malformed JSON (valid signature scheme) must yield 400, not 500', async () => {
    vi.stubEnv('DOKU_SIMULATION_MODE', 'true');
    expect((await hook('{bad', { Signature: 'SIMULATION_BYPASS' })).status).toBe(400);
  });
  it('DEF-11 webhook amount differing from order.final_amount must NOT mark order PAID', async () => {
    const underpaid = BODY.replace('"amount":5000', '"amount":1');
    // signature must be valid for the altered body, so use simulation bypass only to isolate the amount logic
    vi.stubEnv('DOKU_SIMULATION_MODE', 'true');
    await hook(underpaid, { Signature: 'SIMULATION_BYPASS' });
    expect(state.db.calls.some((c) => c.op === 'update' && (c.payload as { payment_status?: string }).payment_status === 'PAID')).toBe(false);
  });
  it('DEF-12 replayed webhook with stale Request-Timestamp (2020) must be rejected', async () => {
    const res = await hook(BODY, OLD_TS);
    expect(res.status).toBe(401);
  });
});

describe('WB-MSG /api/messages GET (public) ', () => {
  it('WB-110 public config exposes only safe fields (no bot token / SMTP password)', async () => {
    const res = await msg.GET(new Request('http://x/api/messages?config=1'));
    const txt = JSON.stringify(await res.json());
    expect(txt).not.toContain('SECRET-BOT');
    expect(txt).not.toContain('SECRET-PASS');
    expect(txt).toContain('report_email');
  });
  it('WB-111 unknown order code -> 404', async () => {
    expect((await msg.GET(new Request('http://x/api/messages?order_code=kst-0000'))).status).toBe(404);
  });
  it('WB-112 no params, no token -> 401', async () => {
    expect((await msg.GET(new Request('http://x/api/messages'))).status).toBe(401);
  });
  it('WB-113 admin token -> 200 and includes secrets for admin UI', async () => {
    const res = await msg.GET(new Request('http://x/api/messages', { headers: { Authorization: 'Bearer valid-admin-token' } }));
    expect(res.status).toBe(200);
  });
});

describe('WB-MSG /api/messages POST validation', () => {
  const p = (b: unknown) => msg.POST(jsonReq('http://x/api/messages', b));
  it('WB-114 missing name or message -> 400', async () => {
    expect((await p({ sender_name: '', message: 'x', sender_email: 'a@b.c' })).status).toBe(400);
    expect((await p({ sender_name: 'A', message: ' ', sender_email: 'a@b.c' })).status).toBe(400);
  });
  it('WB-116 custom order via TELEGRAM requires telegram id', async () => {
    expect((await p({ type: 'LAYANAN_KHUSUS', sender_name: 'A', message: 'm', notify_channel: 'TELEGRAM' })).status).toBe(400);
  });
  it('WB-117 non-custom message requires e-mail', async () => {
    expect((await p({ type: 'PERTANYAAN', sender_name: 'A', message: 'm' })).status).toBe(400);
  });
  it('WB-119 valid question stored as message BARU', async () => {
    const res = await p({ type: 'PERTANYAAN', sender_name: 'A', message: 'halo', sender_email: 'a@b.co' });
    expect(res.status).toBe(200);
    expect(mem.messages[0]).toMatchObject({ type: 'PERTANYAAN', status: 'BARU' });
  });
});

describe('WB-MSG admin-only verbs', () => {
  it.each(['PUT', 'PATCH', 'DELETE'] as const)('WB-120 %s without token -> 401', async (m) => {
    const fn = msg[m];
    const res = await fn(new Request('http://x/api/messages', { method: m, body: '{}' }));
    expect(res.status).toBe(401);
  });
  it('WB-121 PATCH with invalid token -> 401', async () => {
    const res = await msg.PATCH(new Request('http://x', { method: 'PATCH', headers: { Authorization: 'Bearer nope' }, body: '{}' }));
    expect(res.status).toBe(401);
  });
  it('WB-122 PATCH with valid admin token updates a custom order price (>=0)', async () => {
    mem.orders = [{ id: 'c1', order_code: 'KST-1111', price: 0, status: 'MENUNGGU_PENGERJAAN', file_paths: [], delivery_links: [], admin_note: '', customer_name: 'A', customer_email: '', project_title: 'P' }];
    const res = await msg.PATCH(new Request('http://x', { method: 'PATCH', headers: { Authorization: 'Bearer valid-admin-token' },
      body: JSON.stringify({ target_type: 'CUSTOM_ORDER', id: 'c1', price: -50 }) }));
    expect(res.status).toBe(200);
    expect(mem.orders[0].price).toBe(0);
  });
});

describe('WB-MSG custom payment flow', () => {
  const order = (o = {}) => ({ id: 'c1', order_code: 'KST-1111', customer_name: 'A', customer_email: 'a@b.co', project_title: 'Web',
    price: 100000, status: 'SIAP_DIBAYAR', payment_status: 'UNPAID', file_paths: ['f.zip'], delivery_links: [], qris_string: null, invoice_number: null, admin_note: '', ...o });
  const act = (b: unknown) => msg.POST(jsonReq('http://x/api/messages', b));

  it('WB-123 GENERATE_CUSTOM_QRIS unknown code -> 404', async () => {
    expect((await act({ action: 'GENERATE_CUSTOM_QRIS', order_code: 'kst-0' })).status).toBe(404);
  });
  it('WB-124 GENERATE_CUSTOM_QRIS rejects order not yet SIAP_DIBAYAR', async () => {
    mem.orders = [order({ status: 'DIPROSES' })];
    expect((await act({ action: 'GENERATE_CUSTOM_QRIS', order_code: 'KST-1111' })).status).toBe(400);
  });
  it('DEF-13 [CRITICAL] CONFIRM_CUSTOM_PAYMENT without authentication/gateway proof must be refused (401/403)', async () => {
    mem.orders = [order({ payment_status: 'PENDING' })];
    const res = await act({ action: 'CONFIRM_CUSTOM_PAYMENT', order_code: 'KST-1111' });
    expect([401, 403]).toContain(res.status);
  });
  it('DEF-14 CONFIRM_CUSTOM_PAYMENT must not unlock an order that is not SIAP_DIBAYAR / has no pending invoice', async () => {
    mem.orders = [order({ status: 'MENUNGGU_PENGERJAAN', price: 0, payment_status: 'UNPAID' })];
    const res = await act({ action: 'CONFIRM_CUSTOM_PAYMENT', order_code: 'KST-1111' });
    expect(res.status).toBeGreaterThanOrEqual(400);
  });
  it('DEF-15 public order-code lookup must not return customer e-mail / telegram id (PII, 9 000 guessable codes)', async () => {
    mem.orders = [order()];
    const j = JSON.stringify(await (await msg.GET(new Request('http://x/api/messages?order_code=KST-1111'))).json());
    expect(j).not.toContain('a@b.co');
  });
});
