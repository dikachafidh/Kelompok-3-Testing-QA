# Suite White Box RizzFlow (Vitest) — 124 test utama + 12 test condition coverage

Suite ini menguji logika sisi server RizzFlow (`src/lib/doku.ts`, `src/lib/supabase.ts`, dan `src/app/api/**`) memakai Supabase palsu di memori dan *mock* untuk DOKU, email, dan Telegram. Tidak ada koneksi ke database atau pembayaran nyata.

Kode sumber RizzFlow milik pemilik (Faris Maulana) **tidak disertakan** di repositori ini, sehingga suite dijalankan di salinan proyek RizzFlow, bukan di folder ini.

## Isi

| Berkas | Fokus | Test |
| :--- | :--- | :---: |
| `tests/doku.test.ts` | `calculatePromoDiscount`, `createDokuQrisPayment` (simulasi dan live), `checkDokuOrderStatus`, `verifyDokuWebhookSignature` | 27 |
| `tests/checkout-promo-orders.test.ts` | Checkout (email, keranjang, jumlah, promo, pesanan gratis Rp0), validasi promo, cek pesanan | 45 |
| `tests/webhook-messages.test.ts` | Webhook DOKU (tanda tangan, nominal, idempotensi, replay) dan rute messages | 33 |
| `tests/supabase-lib.test.ts` | Pustaka `src/lib/supabase.ts` | 19 |
| `tests/condition-coverage.test.ts` | *Basis path* (V(G)=5) dan *condition coverage* `calculatePromoDiscount`; kondisi `verifyDokuWebhookSignature` (MC/DC) | 12 |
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

## Tambahan 4 Desember 2026: basis path dan condition coverage (Modul 3)

`tests/condition-coverage.test.ts` menambah 12 test (ID `CC-P1`–`CC-P5`, `CC-C4T`, `CC-C1T/C2T/C3T`, `CC-W1`–`CC-W5`):

* `calculatePromoDiscount`: empat kondisi atomik (`Number(x) || 0` untuk subtotal, persen, batas; dan `safeMax > 0`) masing-masing diuji TRUE dan FALSE; V(G) = 1 + 3 + 1 = 5, sehingga ada 5 jalur dasar independen (`CC-P1`–`CC-P5`).
* `verifyDokuWebhookSignature`: kondisi `!clientId || !secretKey` dan perbandingan tanda tangan diuji gaya MC/DC (`CC-W1`–`CC-W5`), termasuk badan permintaan yang diubah.

Hasil (kode terbaru pemilik, 4 Des 2026): **12 test lulus**. Seluruh suite menjadi 136 test: **128 lulus, 8 gagal** (delapan kegagalan sama dengan di atas); coverage statement 46,91%, branch 75,68%, function 54,9% (`doku.ts`: branch 84,09%). Keluaran lengkap: `hasil/vitest-run-2026-12-04.txt` dan `hasil/vitest-condition-coverage-2026-12-04.txt`. Cara menjalankan sama seperti di atas.
