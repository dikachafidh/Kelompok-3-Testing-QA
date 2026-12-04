# Permintaan Izin Tambahan dan Lembar Persetujuan (Sign-off) Pemilik

Berkas ini menyertai email ke pemilik RizzFlow (Faris Maulana). Izin awal (22 November 2026) mencakup pengujian sebagai pengguna biasa. Tim meminta tambahan **terbatas dan tanpa transaksi nyata**, serta persetujuan hasil pengujian.

## A. Izin tambahan yang diminta (pemilik cukup membalas setuju atau menolak per butir)

| No | Permintaan | Risiko bagi situs | Dampak pada laporan bila disetujui |
| :-: | :--- | :--- | :--- |
| 1 | Satu kode promo uji (persentase, ada batas maksimal) untuk `PRM-01` s.d. `PRM-03` | Rendah (tanpa pembayaran) | Tiga test case Blocked bisa dijalankan |
| 2 | Uji HTTP read-only ke endpoint: `POST /api/promo/validate` (kode tidak ada/kosong), `GET /api/orders/<invoice-acak>` (harus 404), `POST /api/checkout` dengan email tidak valid (harus 400). Skrip: `03-whitebox-automation/tests/rizzflow-api-live.spec.ts`. Tidak ada pesanan yang dibuat. | Rendah | Modul API Testing terpenuhi pada situs live |
| 3 | Pesanan uji gratis (promo 100%) atau pembayaran QRIS Rp1 oleh pemilik sendiri, disaksikan tim | Rendah | Fitur Rp0, verifikasi pembayaran, dan email dapat diuji |

Tim **tidak** meminta uji beban, *penetration test* aktif, atau akses admin.

## B. Lembar persetujuan hasil pengujian (UAT sign-off)

Pemilik meninjau ringkasan hasil di `README.md` (Bagian 6 dan 7) dan menyatakan:

| Kriteria penerimaan | Hasil tim | Disetujui pemilik |
| :--- | :--- | :---: |
| Pengguna menemukan produk, menambah ke keranjang, dan membuka halaman pembayaran tanpa bantuan | 11 dari 11 responden berhasil (100%) | Ya / Tidak |
| Skor SUS minimal 68 | 80,0 | Ya / Tidak |
| Temuan Kritis dan Tinggi (`W-01`, `W-02`, `W-03`, `W-05`) telah diterima untuk ditindaklanjuti | 4 temuan dilaporkan | Ya / Tidak |

Nama pemilik: Faris Maulana  
Tanggal: 29 / 11 / 2026  
Status UAT sign-off: **diterima** (balasan email 29 November 2026; tangkapan layar utas email lengkap: `bukti-signoff-permohonan.png` dan `bukti-signoff-penerimaan.png`).
Pernyataan: "Saya telah menerima hasil pengujian di atas." (balasan email diunggah sebagai `01-rencana-pengujian/bukti-balasan-faris.jpeg`; email permintaan: `bukti-permintaan-email.jpeg`)

## C. Jawaban pemilik (email balasan, 29 November 2026 pukul 22.13)

| Butir | Jawaban Faris Maulana |
| :--- | :--- |
| 1. Kode promo uji | `PROMO11`; diskon persen **20%**; minimal belanja **tidak ada**; batas maksimal diskon **Rp10.000**; masa berlaku **1 bulan**; kode **boleh dicantumkan** di laporan GitHub publik |
| 2. Uji API read-only | **Setuju** |
| 3. Persetujuan hasil pengujian | Menyatakan sudah membaca ringkasan hasil dan **menerima hasil pengujian** |

Butir A.3 (pesanan uji gratis atau QRIS Rp1) tidak diminta lewat email ini. Persetujuan berlaku untuk ringkasan hasil per 29 November 2026; hasil eksekusi sesudahnya (`PRM`, uji API live) dilaporkan terpisah di README.
