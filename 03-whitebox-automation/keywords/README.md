# Lapisan Keyword Otomasi (Modul 10)

`keywords.ts` mengubah katalog keyword pada sheet **Definisi Keyword (29119-5)** di Excel menjadi fungsi kode Playwright. Skrip uji `tests/keyword-driven.spec.ts` hanya memanggil keyword, tidak memanggil perintah Playwright langsung (ISO/IEC/IEEE 29119-5:2024).

| Keyword di Excel | Lapisan | Fungsi di kode |
| :--- | :--- | :--- |
| `openPage` | Simple | `openPage(page, url)` |
| `goBack` | Simple | `goBack(page)` |
| `refreshPage` | Simple | `refreshPage(page)` |
| `selectObject` | Simple | `selectObject(page, jenis, nama)` |
| `enterValue` | Simple | `enterValue(page, objek, nilai)` |
| `pressKey` | Simple | `pressKey(page, tombol)` |
| `setViewport` | Simple | `setViewport(page, lebar, tinggi)` |
| `verifyObject` | Simple (verifikasi) | `verifyObject(page, teks, kondisi)` |
| `verifyUrl` | Simple (verifikasi) | `verifyUrl(page, pola)` (ditambah `verifyTitle`, `verifyMeta`) |
| `SearchProduct` | Composite | `SearchProduct(page, kataKunci)` |
| `AddToCart` | Composite | `AddToCart(page)` |
| `OpenCart` | Composite | `OpenCart(page)` |

Keyword `RemoveFromCart`, `StartCheckout`, dan `CheckOrderCode` belum dikodekan karena melibatkan checkout dan pesanan (di luar izin pada situs *live*).

## Test case yang dijalankan lewat keyword

`NAV-01`, `SRC-01`, `SRC-05`, `CNT-01` (uji ulang `INC-02`), dan `CMP-04` (375 px), semuanya baca-saja.

```bash
cd 03-whitebox-automation
npm install
npx playwright install chromium
npm run test:keyword
```
