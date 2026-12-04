# Suite White Box RizzFlow (Vitest) — 124 test

Suite ini menguji logika sisi server RizzFlow (`src/lib/doku.ts`, `src/lib/supabase.ts`, dan `src/app/api/**`) memakai Supabase palsu di memori dan *mock* untuk DOKU, email, dan Telegram. Tidak ada koneksi ke database atau pembayaran nyata.

Kode sumber RizzFlow milik pemilik (Faris Maulana) **tidak disertakan** di repositori ini, sehingga suite dijalankan di salinan proyek RizzFlow, bukan di folder ini.

## Isi

| Berkas | Fokus | Test |
| :--- | :--- | :---: |
| `tests/doku.test.ts` | `calculatePromoDiscount`, `createDokuQrisPayment` (simulasi dan live), `checkDokuOrderStatus`, `verifyDokuWebhookSignature` | 27 |
| `tests/checkout-promo-orders.test.ts` | Checkout (email, keranjang, jumlah, promo, pesanan gratis Rp0), validasi promo, cek pesanan | 45 |
| `tests/webhook-messages.test.ts` | Webhook DOKU (tanda tangan, nominal, idempotensi, replay) dan rute messages | 33 |
| `tests/supabase-lib.test.ts` | Pustaka `src/lib/supabase.ts` | 19 |
| `tests/helpers.ts` | Supabase palsu dan fungsi bantu | - |
| `vitest.config.ts`, `eslint.complexity.mjs` | Konfigurasi Vitest dan aturan kompleksitas siklomatik | - |
| `hasil/` | Keluaran eksekusi 27 November 2026 (Vitest, ESLint, kompleksitas) | - |

## Cara menjalankan

```bash
# di akar salinan proyek RizzFlow (kode terbaru, diperbarui pemilik 22 November 2026)
cp -r <repo>/03-whitebox-automation/whitebox-suite/tests ./tests
cp <repo>/03-whitebox-automation/whitebox-suite/vitest.config.ts ./vitest.config.ts
npm install
npm install -D vitest@^3 @vitest/coverage-v8@^3
npx vitest run --coverage --coverage.reportOnFailure
```

## Hasil (27 November 2026)

124 test: **116 lulus, 8 gagal**. Kedelapan test yang gagal sengaja ditulis sebagai perilaku yang seharusnya, sehingga kegagalannya membuktikan temuan pada kode: `DEF-01`, `DEF-02` (W-07), `DEF-03` (W-02), `DEF-04` (W-10), `DEF-09` dan `DEF-15` (W-01), `DEF-11` (W-03), `DEF-12` (W-13).

Coverage pada 9 berkas yang diinstrumentasi: statement 46,91%, branch 75,12%, function 54,9%. Pengujian dijalankan pada kode terbaru; hasil lama (95 test, 81 lulus, 14 gagal, coverage 95,4%) berasal dari kode sebelum pembaruan pemilik dan tidak lagi berlaku.
