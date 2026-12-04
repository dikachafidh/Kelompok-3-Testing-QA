import { test, expect } from '@playwright/test';

// PENTING: jalankan HANYA setelah pemilik menyetujui butir 2 pada
// 01-rencana-pengujian/Permintaan_Izin_Tambahan_dan_Signoff.md.
// Semua skenario read-only atau negatif: tidak ada pesanan yang dibuat.
const BASE = 'https://rizzflow-theta.vercel.app';

// Dilewati otomatis kecuali variabel lingkungan RIZZFLOW_API_LIVE=1 diatur.
test.skip(!process.env.RIZZFLOW_API_LIVE, 'Butuh izin tertulis pemilik (RIZZFLOW_API_LIVE=1)');

test('API-01 promo/validate: kode tidak ada -> valid=false', async ({ request }) => {
  const res = await request.post(`${BASE}/api/promo/validate`, { data: { code: 'KODETIDAKADA', subtotal: 10000 } });
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(body.valid).toBe(false);
  expect(body.final_amount).toBe(10000);
});

test('API-02 promo/validate: kode kosong -> pesan wajib diisi', async ({ request }) => {
  const res = await request.post(`${BASE}/api/promo/validate`, { data: { code: '', subtotal: 10000 } });
  const body = await res.json();
  expect(body.valid).toBe(false);
  expect(String(body.message)).toContain('kode promo');
});

test('API-03 checkout: email tidak valid ditolak 400 tanpa membuat pesanan', async ({ request }) => {
  const res = await request.post(`${BASE}/api/checkout`, { data: { customer_email: 'abcd', items: [] } });
  expect(res.status()).toBe(400);
});

test('API-04 orders: invoice acak -> 404 (bukan 500)', async ({ request }) => {
  const res = await request.get(`${BASE}/api/orders/INV-0000000000000-000`);
  expect([400, 404]).toContain(res.status());
});
