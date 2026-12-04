import { describe, it, expect, vi, afterEach } from 'vitest';
import crypto from 'crypto';
import { calculatePromoDiscount, verifyDokuWebhookSignature } from '@/lib/doku';

afterEach(() => { vi.unstubAllEnvs(); });

/*
 * Modul 3 (White Box): Basis Path + Condition Coverage pada src/lib/doku.ts
 *
 * calculatePromoDiscount — kondisi atomik (setiap kondisi diuji TRUE dan FALSE):
 *   C1 Number(subtotal) || 0            (subtotal falsy / truthy)
 *   C2 Number(discountPercent) || 0     (persen falsy / truthy)
 *   C3 Number(maxDiscountAmount) || 0   (batas falsy / truthy)
 *   C4 safeMax > 0                      (batas diterapkan / tidak)
 * V(G) = 1 + 3 (operator ||) + 1 (ternary) = 5  -> 5 jalur independen (CC-P1..CC-P5)
 */
describe('CC calculatePromoDiscount (basis path V(G)=5 + condition coverage)', () => {
  it('CC-P1 jalur dasar: semua kondisi truthy, safeMax>0 dan diskon melewati batas', () => {
    expect(calculatePromoDiscount(100000, 50, 20000)).toEqual({ discountAmount: 20000, finalAmount: 80000 });
  });
  it('CC-P2 C4 FALSE: batas 0 -> tanpa batas maksimum', () => {
    expect(calculatePromoDiscount(100000, 10, 0)).toEqual({ discountAmount: 10000, finalAmount: 90000 });
  });
  it('CC-P3 C1 FALSE: subtotal NaN/0 -> dianggap 0', () => {
    expect(calculatePromoDiscount(NaN, 10, 5000)).toEqual({ discountAmount: 0, finalAmount: 0 });
    expect(calculatePromoDiscount(0, 10, 5000)).toEqual({ discountAmount: 0, finalAmount: 0 });
  });
  it('CC-P4 C2 FALSE: persen NaN/0 -> dianggap 0, tanpa diskon', () => {
    expect(calculatePromoDiscount(50000, NaN, 5000)).toEqual({ discountAmount: 0, finalAmount: 50000 });
    expect(calculatePromoDiscount(50000, 0, 5000)).toEqual({ discountAmount: 0, finalAmount: 50000 });
  });
  it('CC-P5 C3 FALSE: batas NaN -> dianggap 0 (tanpa batas)', () => {
    expect(calculatePromoDiscount(40000, 25, NaN)).toEqual({ discountAmount: 10000, finalAmount: 30000 });
  });
  it('CC-C4T diskon mentah lebih kecil dari batas (Math.min memilih diskon mentah)', () => {
    expect(calculatePromoDiscount(10000, 10, 50000)).toEqual({ discountAmount: 1000, finalAmount: 9000 });
  });
  it('CC-C1T/C2T/C3T semua kondisi truthy sekaligus', () => {
    expect(calculatePromoDiscount(20000, 20, 3000).discountAmount).toBe(3000);
  });
});

/*
 * verifyDokuWebhookSignature — kondisi: (!clientId || !secretKey) lalu header === expected
 *   D1a clientId kosong, D1b secretKey kosong, D1c keduanya ada; D2 tanda tangan cocok / tidak
 * Condition coverage (MC/DC): setiap kondisi menentukan hasil secara independen.
 */
describe('CC verifyDokuWebhookSignature (condition coverage / MC-DC)', () => {
  const body = '{"order":{"invoice_number":"INV-1"}}';
  const base = { requestId: 'req-1', requestTimestamp: '2026-12-04T10:00:00Z', rawBody: body };
  const sign = (clientId: string, secret: string) => {
    const digest = crypto.createHash('sha256').update(body, 'utf8').digest('base64');
    const raw = `Client-Id:${clientId}\nRequest-Id:${base.requestId}\nRequest-Timestamp:${base.requestTimestamp}\nRequest-Target:/api/webhooks/doku\nDigest:${digest}`;
    return 'HMACSHA256=' + crypto.createHmac('sha256', secret).update(raw).digest('base64');
  };

  it('CC-W1 clientId kosong (D1a TRUE) -> false', () => {
    vi.stubEnv('DOKU_CLIENT_ID', ''); vi.stubEnv('DOKU_SECRET_KEY', 's');
    expect(verifyDokuWebhookSignature({ ...base, signatureHeader: 'x' })).toBe(false);
  });
  it('CC-W2 secretKey kosong (D1b TRUE, clientId ada) -> false', () => {
    vi.stubEnv('DOKU_CLIENT_ID', 'c'); vi.stubEnv('DOKU_SECRET_KEY', '');
    expect(verifyDokuWebhookSignature({ ...base, signatureHeader: 'x' })).toBe(false);
  });
  it('CC-W3 keduanya ada, tanda tangan benar -> true', () => {
    vi.stubEnv('DOKU_CLIENT_ID', 'c'); vi.stubEnv('DOKU_SECRET_KEY', 's');
    expect(verifyDokuWebhookSignature({ ...base, signatureHeader: sign('c', 's') })).toBe(true);
  });
  it('CC-W4 keduanya ada, tanda tangan salah -> false', () => {
    vi.stubEnv('DOKU_CLIENT_ID', 'c'); vi.stubEnv('DOKU_SECRET_KEY', 's');
    expect(verifyDokuWebhookSignature({ ...base, signatureHeader: 'HMACSHA256=salah' })).toBe(false);
  });
  it('CC-W5 badan permintaan diubah -> tanda tangan tidak lagi cocok', () => {
    vi.stubEnv('DOKU_CLIENT_ID', 'c'); vi.stubEnv('DOKU_SECRET_KEY', 's');
    const sig = sign('c', 's');
    expect(verifyDokuWebhookSignature({ ...base, rawBody: body + ' ', signatureHeader: sig })).toBe(false);
  });
});
