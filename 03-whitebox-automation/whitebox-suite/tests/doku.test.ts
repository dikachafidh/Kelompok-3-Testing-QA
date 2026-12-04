import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import {
  calculatePromoDiscount,
  createDokuQrisPayment,
  verifyDokuWebhookSignature,
  checkDokuOrderStatus,
} from '@/lib/doku';
import crypto from 'crypto';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('WB-DOKU calculatePromoDiscount (statement + decision + boundary)', () => {
  it('WB-01 percentage below cap', () => {
    expect(calculatePromoDiscount(30000, 20, 10000)).toEqual({ discountAmount: 6000, finalAmount: 24000 });
  });
  it('WB-02 discount capped at max_discount_amount', () => {
    expect(calculatePromoDiscount(100000, 20, 10000).discountAmount).toBe(10000);
  });
  it('WB-03 rounds fractional rupiah (15% of 19999 = 2999.85 -> 3000)', () => {
    expect(calculatePromoDiscount(19999, 15, 99999).discountAmount).toBe(3000);
  });
  it('WB-04 100% promo -> final amount 0, never negative', () => {
    expect(calculatePromoDiscount(5000, 100, 999999)).toEqual({ discountAmount: 5000, finalAmount: 0 });
  });
  it('WB-05 percent above 100 is clamped to 100', () => {
    expect(calculatePromoDiscount(5000, 250, 0).discountAmount).toBe(5000);
  });
  it('WB-06 max_discount_amount = 0 means no cap', () => {
    expect(calculatePromoDiscount(50000, 20, 0).discountAmount).toBe(10000);
  });
  it('WB-07 negative or non-numeric inputs are treated as 0', () => {
    expect(calculatePromoDiscount(-100, 20, 0)).toEqual({ discountAmount: 0, finalAmount: 0 });
    expect(calculatePromoDiscount(NaN, 20, 0).finalAmount).toBe(0);
    expect(calculatePromoDiscount(1000, -5, 0).discountAmount).toBe(0);
  });
  it('WB-08 subtotal 0 -> no discount', () => {
    expect(calculatePromoDiscount(0, 20, 10000)).toEqual({ discountAmount: 0, finalAmount: 0 });
  });
});

describe('WB-DOKU createDokuQrisPayment', () => {
  beforeEach(() => vi.stubEnv('DOKU_SIMULATION_MODE', 'true'));

  it('WB-17 simulation mode: no network, embeds invoice, expiry = +60 min', async () => {
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-19T00:00:00Z'));
    const r = await createDokuQrisPayment({ invoiceNumber: 'INV-9-999', amount: 5000, customerEmail: 'a@b.co' });
    expect(f).not.toHaveBeenCalled();
    expect(r.qris_string).toContain('INV-9-999');
    expect(r.expires_at).toBe('2026-11-19T01:00:00.000Z');
  });

  describe('live mode (fetch mocked)', () => {
    beforeEach(() => {
      vi.stubEnv('DOKU_SIMULATION_MODE', 'false');
      vi.stubEnv('DOKU_CLIENT_ID', 'BRN-X');
      vi.stubEnv('DOKU_SECRET_KEY', 'SK-X');
    });
    const ok = (payment: unknown) =>
      vi.fn(async () => ({ ok: true, status: 200, text: async () => JSON.stringify({ response: { payment } }) }));

    it('WB-18 sends signed POST to sandbox by default with 60-min due date', async () => {
      const f = ok({ qr_string: 'QR123' });
      vi.stubGlobal('fetch', f);
      await createDokuQrisPayment({ invoiceNumber: 'INV-1', amount: 7000, customerEmail: 'x@y.id' });
      const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit & { headers: Record<string, string> }];
      expect(url).toBe('https://api-sandbox.doku.com/checkout/v1/payment');
      expect(init.method).toBe('POST');
      expect(init.headers['Client-Id']).toBe('BRN-X');
      expect(init.headers.Signature).toMatch(/^HMACSHA256=/);
      expect(JSON.parse(init.body as string).payment.payment_due_date).toBe(60);
    });
    it('WB-19 honours DOKU_API_BASE_URL', async () => {
      vi.stubEnv('DOKU_API_BASE_URL', 'https://api.doku.com/');
      const f = ok({ url: 'https://pay.doku/x' });
      vi.stubGlobal('fetch', f);
      await createDokuQrisPayment({ invoiceNumber: 'I', amount: 1000, customerEmail: 'a@b.co' });
      expect((f.mock.calls[0] as unknown[])[0]).toBe('https://api.doku.com/checkout/v1/payment');
    });
    it('WB-20 callback_url uses the official https domain, not localhost', async () => {
      vi.stubEnv('NEXT_PUBLIC_APP_URL', 'http://localhost:3000');
      const f = ok({ url: 'https://pay.doku/x' });
      vi.stubGlobal('fetch', f);
      await createDokuQrisPayment({ invoiceNumber: 'INV-5', amount: 1000, customerEmail: 'a@b.co' });
      const init = (f.mock.calls[0] as unknown as [string, { body: string }])[1];
      expect(JSON.parse(init.body).order.callback_url).toBe('https://rizzflow-theta.vercel.app/checkout?invoice=INV-5');
    });
    it('WB-21 amount is sent as a rounded integer', async () => {
      const f = ok({ url: 'https://pay.doku/x' });
      vi.stubGlobal('fetch', f);
      await createDokuQrisPayment({ invoiceNumber: 'I', amount: 1000.6, customerEmail: 'a@b.co' });
      const init = (f.mock.calls[0] as unknown as [string, { body: string }])[1];
      expect(JSON.parse(init.body).order.amount).toBe(1001);
    });
    it('WB-21b response without qr_string/url -> throws (no fake QR)', async () => {
      vi.stubGlobal('fetch', ok({}));
      await expect(createDokuQrisPayment({ invoiceNumber: 'I', amount: 1000, customerEmail: 'a@b.co' })).rejects.toThrow(/tidak menyertakan/);
    });
    it('WB-22 non-2xx -> throws with upstream message', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 500, text: async () => JSON.stringify({ error: { message: 'boom' } }) })));
      await expect(createDokuQrisPayment({ invoiceNumber: 'I', amount: 1000, customerEmail: 'a@b.co' })).rejects.toThrow(/boom/);
    });
    it('WB-22c non-JSON response -> throws invalid-response error', async () => {
      vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, text: async () => '<html>' })));
      await expect(createDokuQrisPayment({ invoiceNumber: 'I', amount: 1000, customerEmail: 'a@b.co' })).rejects.toThrow(/tidak valid/);
    });
    it('WB-22b missing client id/secret -> throws configuration error', async () => {
      vi.stubEnv('DOKU_CLIENT_ID', '');
      await expect(createDokuQrisPayment({ invoiceNumber: 'I', amount: 1000, customerEmail: 'a@b.co' })).rejects.toThrow(/DOKU_CLIENT_ID/);
    });
  });
});

describe('WB-DOKU checkDokuOrderStatus', () => {
  it('WB-26 simulation mode -> PENDING without network', async () => {
    vi.stubEnv('DOKU_SIMULATION_MODE', 'true');
    const f = vi.fn(); vi.stubGlobal('fetch', f);
    expect(await checkDokuOrderStatus('INV-1')).toBe('PENDING');
    expect(f).not.toHaveBeenCalled();
  });
  it('WB-27 no credentials -> UNKNOWN', async () => {
    vi.stubEnv('DOKU_SIMULATION_MODE', 'false');
    vi.stubEnv('DOKU_CLIENT_ID', ''); vi.stubEnv('DOKU_SECRET_KEY', '');
    expect(await checkDokuOrderStatus('INV-1')).toBe('UNKNOWN');
  });
  it.each([['SUCCESS'], ['FAILED'], ['EXPIRED'], ['PENDING']])('WB-28 status %s mapped from response', async (st) => {
    vi.stubEnv('DOKU_SIMULATION_MODE', 'false');
    vi.stubEnv('DOKU_CLIENT_ID', 'BRN-X'); vi.stubEnv('DOKU_SECRET_KEY', 'SK-X');
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ transaction: { status: st.toLowerCase() } }) })));
    expect(await checkDokuOrderStatus('INV-1')).toBe(st);
  });
  it('WB-29 non-OK response or network error -> UNKNOWN', async () => {
    vi.stubEnv('DOKU_SIMULATION_MODE', 'false');
    vi.stubEnv('DOKU_CLIENT_ID', 'BRN-X'); vi.stubEnv('DOKU_SECRET_KEY', 'SK-X');
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, json: async () => ({}) })));
    expect(await checkDokuOrderStatus('INV-1')).toBe('UNKNOWN');
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('net'); }));
    expect(await checkDokuOrderStatus('INV-1')).toBe('UNKNOWN');
  });
});

describe('WB-DOKU verifyDokuWebhookSignature', () => {
  const body = '{"order":{"invoice_number":"INV-1-111","amount":5000},"transaction":{"status":"SUCCESS"}}';
  const oracle = (secret: string, raw: string) => {
    const digest = crypto.createHash('sha256').update(raw, 'utf8').digest('base64');
    const comp = `Client-Id:BRN-TEST\nRequest-Id:req-123\nRequest-Timestamp:2026-11-19T09:00:00Z\nRequest-Target:/api/webhooks/doku\nDigest:${digest}`;
    return 'HMACSHA256=' + crypto.createHmac('sha256', secret).update(comp, 'utf8').digest('base64');
  };
  const p = (over = {}) => ({ requestId: 'req-123', requestTimestamp: '2026-11-19T09:00:00Z', rawBody: body, signatureHeader: oracle('SK-TEST', body), ...over });
  beforeEach(() => { vi.stubEnv('DOKU_CLIENT_ID', 'BRN-TEST'); vi.stubEnv('DOKU_SECRET_KEY', 'SK-TEST'); });

  it('WB-23 matches independently computed signature', () => {
    expect(verifyDokuWebhookSignature(p())).toBe(true);
  });
  it('WB-24 no secret or client id -> false', () => {
    vi.stubEnv('DOKU_SECRET_KEY', '');
    expect(verifyDokuWebhookSignature(p())).toBe(false);
  });
  it('WB-25 tampered body, wrong secret, or garbage header -> false', () => {
    expect(verifyDokuWebhookSignature(p({ rawBody: body.replace('5000', '1') }))).toBe(false);
    expect(verifyDokuWebhookSignature(p({ signatureHeader: oracle('OTHER', body) }))).toBe(false);
    expect(verifyDokuWebhookSignature(p({ signatureHeader: 'garbage' }))).toBe(false);
  });
});
