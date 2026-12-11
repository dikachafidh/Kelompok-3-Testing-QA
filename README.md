# Laporan Pengujian Perangkat Lunak (QA) — Website RizzFlow

Laporan pengujian untuk aplikasi web **RizzFlow** (`https://rizzflow-theta.vercel.app/`). Semua ada di README ini — **tidak memakai dokumen Word terpisah**.

* Standar: ISO/IEC/IEEE 29119-5:2024 (*keyword-driven testing*).
* Cakupan: perencanaan → desain *test case* → eksekusi (*black-box*, *non-functional*, *white-box*) → katalog temuan → validasi praktisi QA.
* Alur mengikuti 4 tahap modul perkuliahan (lihat Bagian 3).

> Versi 1.9 — 10 Desember 2026 (`SEC-04` dieksekusi dengan kode uji `KST-2437`, hasil Fail/`INC-11`; `PRF-06` load test ringan, hasil Pass; keduanya atas izin tertulis tambahan pemilik). Versi 1.8 — 4 Desember 2026 (uji ulang `CNT-01` Pass; `INC-02` Verified). Versi 1.6 — 28 November 2026. Hasil white box dijalankan ulang pada kode terbaru unggahan pemilik (22 November 2026).

---

## 1. Informasi Proyek & Tim

* **Objek Uji:** Website RizzFlow — `https://rizzflow-theta.vercel.app/`
* **Pemberi Izin:** Faris Maulana (pemilik RizzFlow). Izin tertulis via email 22 November 2026, berlaku sampai 1 Januari 2027 (bukti: `01-rencana-pengujian/`).
* **Standar:** ISO/IEC/IEEE 29119-5:2024 (*Keyword-Driven Testing*), tanpa klaim *conformance* terhadap klausul 7. Karakteristik mutu mengacu ISO/IEC 25010.
* **Mata Kuliah / Dosen:** Testing dan QA Perangkat Lunak — Asep Erlan Maulana, S.Kom., M.Kom. — Universitas Pamulang, 2026.
* **Narasumber QA:** Maulida Rizki (QA Engineer, perbankan, 3 tahun pengalaman).
* **Tim (Kelompok 3):**

| Nama | NIM | Peran utama |
| :--- | :--- | :--- |
| Azaria Bunga | 231011400808 | Pengujian *usability* (11 responden), survei SUS, evaluasi heuristik |
| Bagus Saputro | 231011402742 | Uji katalog dan detail produk pada situs *live*, wawancara praktisi QA |
| Dhemes Ichsan Ramadhani | 231011401260 | Pengelolaan *keyword*, referensi IEEE, matriks Excel *test case* |
| Dika Chafizh Hizbulloh | 231011400064 | Desain *test case*, white box (Vitest), otomasi E2E (Playwright), performa, keamanan dasar, kompatibilitas |

---

## 2. Struktur Repositori

```text
Kelompok-3-Testing-QA/
├── 01-rencana-pengujian/        # Bukti izin tertulis pemilik objek uji
├── 02-test-cases/               # Lampiran_2_Daftar_Test_Case_RizzFlow.xlsx (85 baris + definisi keyword)
├── 03-whitebox-automation/      # Playwright (tests/), unit test mandiri, dan keywords/, dan whitebox-suite/ (124 test utama + 12 test condition coverage)
├── 04-laporan-defect/           # Laporan_Defect_RizzFlow.md (22 temuan, 21 terbuka), defect-log.csv, Test_Closure_Report, catatan wawancara QA
├── 05-bukti-pengujian/          # Screenshot, laporan Lighthouse, bukti usability dan otomasi
└── README.md                    # Laporan pengujian (dokumen utama)
```

| Folder | Isi |
| :--- | :--- |
| `01-rencana-pengujian/` | `bukti-izin-owner-01.jpeg`, `bukti-izin-owner-02.jpeg`, `Permintaan_Izin_Tambahan_dan_Signoff.md` (permintaan izin tambahan dan lembar sign-off UAT) |
| `02-test-cases/` | Excel 5 sheet: Ringkasan Pengujian, Daftar Test Case (81 *black-box* + 3 E2E), Definisi Keyword (29119-5), Keterlacakan Fitur, Uji Tambahan (STT; `STT-01` Fail dan memperkuat `INC-01`, `STT-02` belum dieksekusi) |
| `03-whitebox-automation/` | `tests/rizzflow-e2e.spec.ts`, `tests/rizzflow-tambahan.spec.ts`, `tests/capture-evidence.spec.ts` (pengambil screenshot bukti, baca-saja), `tests/keyword-driven.spec.ts` dan `keywords/keywords.ts` (otomasi berbasis keyword), `tests/rizzflow-api-live.spec.ts` (uji API live, dilewati sampai izin diberikan), `unit-tests/whitebox-promo.test.ts`, `whitebox-suite/` (suite lengkap, lihat `whitebox-suite/README.md`), `package.json` |
| `04-laporan-defect/` | `Laporan_Defect_RizzFlow.md` (detail tiap temuan), `defect-log.csv` (log bug untuk GitHub Issues), `create_issues.py` (pembuat Issues; dry-run secara bawaan), `Test_Closure_Report_RizzFlow.md` (laporan penutupan), `Wawancara_Validasi_QA_RizzFlow-v2_Terisi.docx` |
| `05-bukti-pengujian/` | `evidence/` (manual dan lokal), `lighthouse/`, `usb/`, `automation-whitebox/` |

---

## 3. Alur Pengujian dan Pemetaan Modul Perkuliahan

Pengujian berjalan dalam empat tahap. Tahap eksekusi dibagi tiga karena materinya luas (unit dan integrasi; sistem, UAT, performa, keamanan; otomasi, regresi, API).

| Tahap | Modul (Pertemuan) | Yang dikerjakan pada RizzFlow | Artefak |
| :--- | :--- | :--- | :--- |
| **1. Perencanaan** | 1 Pengantar Testing & QA; 2 Tahapan Testing & QA | Tujuan, lingkup (diuji dan tidak diuji), izin pemilik, lingkungan, pembagian tugas, kriteria status dan severity (Bagian 4) | `01-rencana-pengujian/`, Bagian 1 dan 4 |
| **2. Desain** | 3 Strategi (White Box); 4 Black/Gray Box; 7 Fungsional & Non-Fungsional | 85 *test case* berkeyword (EP, BVA, *Decision Table*, *Error Guessing*, *Exploratory*); basis path pada logika promo; pemisahan fungsional dan non-fungsional (Bagian 5) | `02-test-cases/` |
| **3a. Eksekusi: unit dan integrasi** | 5 Unit Testing; 6 Integration Testing | Vitest 124 test: unit `calculatePromoDiscount` dan HMAC; integrasi checkout, promo, webhook, supabase dengan Supabase palsu dan *mock* DOKU (stub/driver) | `03-whitebox-automation/whitebox-suite/` |
| **3b. Eksekusi: sistem, UAT, performa, keamanan** | 8 System Testing; 9 UAT; 13 Performance; 14 Security | 82 *test case* pada situs *live* dan instans lokal: fungsional, usability 11 responden (SUS), Lighthouse dan Slow 4G, HTTPS dan XSS, kompatibilitas, aksesibilitas | `05-bukti-pengujian/` |
| **3c. Eksekusi: otomasi, regresi, API** | 10 Automation; 11 Regression; 12 API Testing | Playwright `AUTO-01` s.d. `AUTO-03` dijalankan 25 dan 27 November (regresi); uji API lewat *route handler* (checkout, promo, orders, webhook, messages); `SVC` dan `NAV` diuji ulang pada kode terbaru | `03-whitebox-automation/tests/` |
| **4. Pelaporan** | 15 Manajemen Bug; 16 Dokumentasi Pengujian | Katalog temuan (INC, W, S) dengan severity dan status; README ini sebagai *test report*; validasi praktisi QA | `04-laporan-defect/`, Bagian 6 sampai 8 |

---

## 4. Tahap 1 — Perencanaan

### 4.1 Lingkup

**Diuji** (karakteristik mutu: *functional suitability*, *interaction capability*, *performance efficiency*, *compatibility*, *reliability*, keamanan dasar, *quality-in-use*):

| ID | Fitur | Prioritas |
| :--- | :--- | :---: |
| F-01 | Navigasi (tab, bilah bawah, tombol, tautan) | Tinggi |
| F-02 | Pencarian dan kategori | Tinggi |
| F-03 | Detail produk | Tinggi |
| F-04 | Keranjang dan checkout sampai tampil QRIS | Tinggi |
| F-05 | Layanan kustom dan cek kode transaksi | Tinggi |
| F-06 | Tampilan di HP dan browser lain | Sedang |
| F-07 | Kecepatan muat halaman | Tinggi |
| F-08 | Konten, metadata, dan aksesibilitas | Sedang |

**Tidak diuji / berstatus Blocked** karena batas izin pemilik (kode promo `PRM-01` s.d. `PRM-03` sudah dieksekusi 3 Desember 2026 setelah pemilik memberi kode `PROMO11` pada 29 November 2026):

* Pembayaran QRIS sungguhan dan pengiriman email file (`CRT-10`, masih Blocked). Cek kode pesanan kustom aktif (`SEC-04`) sempat Blocked, tetapi dieksekusi 10 Desember 2026 setelah pemilik memberi kode pesanan uji `KST-2437` (lihat Bagian 6.1 dan 6.2) — hasil **Fail**, mengonfirmasi temuan `W-01`/`INC-11`.
* Kode promo di situs *live* (`PRM-01` s.d. `PRM-03`): awalnya Blocked; setelah pemilik memberi kode uji `PROMO11` (29 November 2026), dijalankan 3 Desember 2026 lewat API validasi promo tanpa transaksi (bukti `automation-whitebox/API-live_curl-promo-orders.png`).
* Fitur baru pada kode terbaru yang butuh transaksi atau akses pemilik: pesanan gratis Rp0 (di situs *live*), tombol *Verifikasi Pembayaran* dan *polling* status, dan dashboard admin (`orders/manage`). Fitur ini hanya tercakup sebagian oleh white box.
* Uji beban penuh/*stress test*, dan *penetration test*; sisi admin; sistem pihak ketiga (DOKU, Supabase, Vercel). Pengecualian: load test ringan (`PRF-06`, maksimal 30 permintaan/menit ke halaman publik) dieksekusi 10 Desember 2026 dengan izin tertulis tambahan pemilik — hasil Pass.

### 4.2 Etika dan izin
Pengujian dilakukan seperti pengguna biasa setelah izin tertulis. Tidak ada pembayaran atau pesanan sungguhan, tidak menebak kode pesanan orang lain, dan tidak menyimpan data pribadi pihak lain. Kode sumber RizzFlow hanya dipakai lokal; yang dibagikan ke repositori hanya berkas test dan laporan.

### 4.3 Lingkungan

| Aspek | Rincian |
| :--- | :--- |
| Desktop | MSI GF63 Thin 11UC (Core i7-11800H, 16 GB), Windows 11; Chrome 157, Edge 158, Playwright Chromium |
| HP | Poco X6 Pro, Android 16; Chrome 157 dan Firefox 160 (viewport 406x792, DPR 3) |
| Alat | Playwright, Vitest, Google Lighthouse 13.5.0, Chrome DevTools, axe-core, `tsc`, ESLint, `npm audit` |
| Situs *live* | `https://rizzflow-theta.vercel.app/` (22 s.d. 27 November 2026) |
| Instans lokal | Build dari kode sumber pemilik dengan Supabase tiruan dan pembayaran simulasi (hasil lokal belum tentu sama dengan situs *live*) |

### 4.4 Kriteria status dan severity

| Status | Definisi |
| :--- | :--- |
| Pass | Hasil aktual sama dengan yang diharapkan |
| Fail | Hasil aktual berbeda; wajib ada insiden dan bukti |
| Blocked | Tidak dapat dijalankan; alasan dicatat |
| Not Run | Belum dijalankan |

| Severity | Definisi |
| :--- | :--- |
| Kritis | Pembeli tidak bisa menyelesaikan pembelian, atau data pembeli terekspos |
| Tinggi | Fungsi penting salah atau menyesatkan (mis. total atau nominal salah) |
| Sedang | Fungsi sekunder salah atau pengalaman pengguna terganggu |
| Rendah | Kosmetik atau konten |

*Pass rate* = Pass / (Pass + Fail); *Blocked* tidak dihitung.

### 4.5 Kriteria masuk dan keluar

| | Kriteria | Kondisi |
| :--- | :--- | :---: |
| Masuk | Izin tertulis pemilik diterima | Terpenuhi (22 Nov 2026) |
| Masuk | Situs *live* dapat diakses dan kode sumber dapat dibangun secara lokal | Terpenuhi |
| Masuk | Lingkungan, alat, dan data uji tercatat (Bagian 4.3) | Terpenuhi |
| Keluar | Semua *test case* dieksekusi atau berstatus Blocked dengan alasan (tidak ada *Not Run*) | Terpenuhi (black-box 82: 81 dieksekusi dan 1 Blocked; 0 *Not Run*; white box 124 dieksekusi) |
| Keluar | Setiap *Fail* punya insiden, saran perbaikan, dan bukti | **Terpenuhi:** seluruh *Fail* punya screenshot (Bagian 10); semua bukti sudah berupa gambar |
| Keluar | Tidak ada temuan Kritis yang disembunyikan | Terpenuhi: `W-01` (Kritis) dan `W-05` (Kritis bersyarat) dilaporkan |
| Keluar | Laporan dan bukti tersimpan di repositori; praktisi QA memvalidasi | Terpenuhi (Bagian 8); wawancara diisi langsung oleh praktisi QA |

### 4.6 Jadwal, sumber daya, dan risiko

| Tanggal | Kegiatan |
| :--- | :--- |
| 18–19 Nov 2026 | Analisis statis awal, white box awal, black box lokal |
| 22–24 Nov 2026 | Izin pemilik; uji situs *live* (katalog, detail, kompatibilitas, keamanan dasar), Lighthouse, usability 11 responden |
| 25 Nov 2026 | Otomasi Playwright dan Vitest |
| 26–27 Nov 2026 | Wawancara praktisi QA (27 Nov); kode sumber terbaru dari pemilik; white box, analisis statis, `SVC`, `NAV-05`, `NAV-08` dijalankan ulang; `QTY`, `FLT` pada situs *live* |
| 28 Nov 2026 | Finalisasi README, Excel, dan laporan defect |
| 29 Nov–4 Des 2026 | Persetujuan pemilik dan kode promo uji; `PRM-01`–`03`, `STT-01`, `STT-02`, bukti tambahan `NAV`, `CMP`, `CNT-03`, `CRT`, `ACC-05`; uji ulang `CNT-01` (4 Des, `INC-02` Verified); Test Closure Report |

Sumber daya: 4 penguji (peran di Bagian 1), perangkat dan alat di Bagian 4.3.

| Risiko | Dampak | Penanganan |
| :--- | :--- | :--- |
| Izin pemilik terbatas (tanpa transaksi, kode promo, admin) | Beberapa skenario Blocked | Dicatat sebagai Blocked; logika diuji lewat white box; izin tambahan diminta ke pemilik |
| Hasil lokal dan situs *live* dapat berbeda | Hasil lokal belum tentu berlaku di *live* | Ditandai pada kolom *Lingkungan Eksekusi* di Excel |
| Kode sumber pemilik berubah | Hasil lama tidak berlaku | Pengujian ulang pada kode terbaru (Bagian 6.3) |
| Responden usability hanya 11 orang | Generalisasi terbatas | Dilaporkan sebagai batasan |

---

## 5. Tahap 2 — Desain *Test Case*

* **Notasi:** dua lapisan *keyword* sesuai 29119-5. Lapisan antarmuka (*simple*): `openPage`, `selectObject`, `enterValue`, `verifyObject`, `verifyUrl`, dan lain-lain. Lapisan domain (*composite*): `SearchProduct`, `AddToCart`, `OpenCart`, `RemoveFromCart`, `StartCheckout`, `CheckOrderCode`. Definisi lengkap ada di sheet *Definisi Keyword* pada Excel.
* **Teknik:** *Equivalence Partitioning*, *Boundary Value Analysis*, *Decision Table*, *Error Guessing*, *Exploratory*, *Task-Based Testing* (usability), dan *Basis Path* dengan *Cyclomatic Complexity* untuk white box.
* **Daftar lengkap:** `02-test-cases/Lampiran_2_Daftar_Test_Case_RizzFlow.xlsx` berisi ID, skenario, langkah *keyword*, data uji, *expected*, prioritas, *actual*, status, dan bukti untuk 82 *test case* + 3 E2E. Ringkasan per kelompok ada di Bagian 6.2.

### Keterlacakan fitur ke *test case* dan temuan

| Fitur (Bagian 4.1) | Kelompok test case | Total | Pass | Fail | Blocked | Temuan terkait |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| F-01 Navigasi | `NAV` | 9 | 9 | 0 | 0 | - |
| F-02 Pencarian, kategori, filter | `SRC`, `CAT`, `FLT` | 14 | 14 | 0 | 0 | - |
| F-03 Detail produk | `PRD` | 4 | 3 | 1 | 0 | `INC-01` |
| F-04 Keranjang, checkout, promo | `CRT`, `PRM`, `QTY` | 14 | 9 | 1 | 4 | `INC-05`, `W-01`, `W-02`, `W-03`, `W-05`, `W-07`, `W-10`, `W-12`, `W-13` |
| F-05 Layanan kustom, cek kode | `SVC` | 6 | 6 | 0 | 0 | `W-01` (kode `KST`) |
| F-06 Tampilan HP, browser lain, usability | `CMP`, `USB` | 13 | 13 | 0 | 0 | - |
| F-07 Kecepatan muat | `PRF` | 5 | 4 | 1 | 0 | `INC-09`, `INC-10` |
| F-08 Konten, keamanan dasar, keandalan, aksesibilitas | `CNT`, `SEC`, `REL`, `ACC` | 16 | 10 | 5 | 1 | `INC-02` (Verified), `INC-03`, `INC-04`, `INC-06`, `INC-07`, `INC-08`, `S-01`–`S-03` |
| Otomasi E2E (regresi) | `AUTO` | 3 | 3 | 0 | 0 | - |

Excel juga memuat kolom *Prasyarat* dan *Lingkungan Eksekusi* untuk tiap baris, serta sheet *Keterlacakan Fitur*.

---

## 6. Tahap 3 — Eksekusi dan Hasil

### 6.1 Ringkasan hasil

| Kategori | Metode / Alat | Total | Pass | Fail | Blocked | Pass rate |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| Functional / Black-box (`NAV`–`SVC`) | Keyword-driven, EP, BVA, Decision Table | 41 | 38 | 2 | 1 | 95,0% *(dari 40)* |
| Tambahan masukan QA (`PRM`, `QTY`, `FLT`) | BVA, Decision Table (situs *live*) | 6 | 3 | 0 | 3 | 100% *(dari 3)* |
| Usability (`USB`) | Task-based, SUS 11 responden | 7 | 7 | 0 | 0 | 100% (SUS **80,0**) |
| Compatibility (`CMP`) | Lintas browser dan perangkat | 6 | 6 | 0 | 0 | 100% |
| Performance (`PRF`) | Lighthouse 13.5, DevTools Slow 4G, load test ringan | 6 | 5 | 1 | 0 | 83,3% |
| Reliability, Security, Content, Accessibility | Error guessing, inspeksi non-intrusif, axe-core | 16 | 10 | 6 | 0 | 62,5% |
| **Subtotal black-box dan non-fungsional** | **ISO/IEC/IEEE 29119-5:2024** | **82** | **72** | **9** | **1** | **88,9%** *(dari 81)*; 87,8% dari 82 |
| **White box (unit dan API)** | **Vitest**, kode terbaru | **124** | **116** | **8** | **0** | **93,5%** *(8 Fail = temuan kode)* |
| Otomasi E2E UI (`AUTO-01`–`03`) | Playwright, situs *live* | 3 | 3 | 0 | 0 | 100% |

* **Blocked (1):** `CRT-10` (alasan di Bagian 4.1).
* **Dibuka lewat izin tambahan (10 Des 2026):** `SEC-04` (kode uji `KST-2437`) → **Fail**, mengonfirmasi `W-01` sebagai `INC-11`. `PRF-06` (load test ringan) → **Pass**.
* **Dibuka 3 Des 2026:** `PRM-01`–`03` setelah pemilik memberi kode promo.
* **Catatan lingkungan:** `NAV`, `SRC`, `CRT`, `REL`, `ACC`, `CNT-04`, `CNT-05` dari instans lokal, belum dikonfirmasi di situs *live*. `SVC-01`–`06`, `NAV-05`, `NAV-08` diuji ulang pada kode terbaru (27 Nov 2026).

### 6.2 Rekap per modul (black-box dan non-fungsional)

| Modul | ID | Total | Pass | Fail | Blocked | Ringkasan |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| Navigasi | `NAV-01`–`NAV-09` | 9 | 9 | 0 | 0 | Tab header, bilah bawah HP, logo, tombol CTA, Back/Forward normal. `NAV-05` dan `NAV-08` diuji ulang pada UI baru (*Pesan Jasa Kustom*, tautan kode transaksi). |
| Pencarian | `SRC-01`–`SRC-07` | 7 | 7 | 0 | 0 | Kata kunci ada/tidak ada, kosong, 1–100 karakter, tidak sensitif huruf, karakter spesial. |
| Katalog | `CAT-01`–`CAT-05` | 5 | 5 | 0 | 0 | Filter kategori, urutan Termurah, tab Promo, lencana. |
| Detail Produk | `PRD-01`–`PRD-04` | 4 | 3 | 1 | 0 | `PRD-04` Fail: tombol `X` mengembalikan ke *Home* dan menghapus filter (`INC-01`). |
| Keranjang dan Checkout | `CRT-01`–`CRT-10` | 10 | 8 | 1 | 1 | `CRT-07` Fail: email 250 karakter diterima (`INC-05`); `CRT-10` Blocked. |
| Layanan Kustom | `SVC-01`–`SVC-06` | 6 | 6 | 0 | 0 | Empat layanan tampil; tombol *Diskusi via WhatsApp*; cek kode transaksi (`ABC-0000`, kosong, spasi tepi); validasi form Klaim Garansi. |
| Usability | `USB-01`–`USB-07` | 7 | 7 | 0 | 0 | 11 dari 11 responden menyelesaikan tugas; rata-rata SUS 80,0 (ambang 68). |
| Compatibility | `CMP-01`–`CMP-06` | 6 | 6 | 0 | 0 | Responsif tanpa *horizontal scroll* di Chrome 157, Edge 158, Firefox 160, dan zoom 200%. |
| Performance | `PRF-01`–`PRF-06` | 6 | 5 | 1 | 0 | `PRF-01` Fail: median LCP Mobile 2,9 s (> 2,5 s) (`INC-09`, `INC-10`). `PRF-06` Pass: load test ringan 30/30 permintaan berhasil (izin tambahan pemilik, 10 Des 2026). |
| Reliabilitas | `REL-01`–`REL-02` | 2 | 1 | 1 | 0 | `REL-01` Fail: 404 bawaan tanpa tautan kembali (`INC-06`). |
| Keamanan dasar | `SEC-01`–`SEC-04` | 4 | 3 | 1 | 0 | HTTPS aktif, bebas *mixed content*, sanitasi XSS aman; `SEC-04` Fail (dieksekusi 10 Des 2026 dengan kode uji `KST-2437`): endpoint cek pesanan membocorkan nama & email pembeli, mengonfirmasi `W-01` (`INC-11`). |
| Konten dan teknis | `CNT-01`–`CNT-05` | 5 | 3 | 2 | 0 | `CNT-01` Pass pada uji ulang 4 Des 2026 (metadata sudah diperbaiki pemilik); `CNT-02` Fail; `CNT-04` Fail (tidak ada T&C/Privasi). |
| Aksesibilitas | `ACC-01`–`ACC-05` | 5 | 3 | 2 | 0 | `ACC-04` Fail (kontras < 4,5:1); `ACC-05` Fail (tombol `+` 36 px). |
| Masukan QA | `PRM-01`–`FLT-02` | 6 | 6 | 0 | 0 | `QTY-01`, `FLT-01`, `FLT-02` lulus di situs *live*; `PRM-01`–`03` lulus lewat API validasi promo dengan kode `PROMO11` (tampilan checkout belum punya screenshot). |

### 6.3 White box, analisis statis, dan otomasi (`03-whitebox-automation/`)

**White box (Vitest).** Dijalankan 27 November 2026 pada kode terbaru (unggahan pemilik 22 November). Suite lengkap di `whitebox-suite/`.

| Berkas test | Fokus | Test |
| :--- | :--- | :---: |
| `doku.test.ts` | `calculatePromoDiscount`, `createDokuQrisPayment`, `checkDokuOrderStatus`, `verifyDokuWebhookSignature` | 27 |
| `checkout-promo-orders.test.ts` | Checkout (termasuk pesanan gratis Rp0), validasi promo, cek pesanan | 45 |
| `webhook-messages.test.ts` | Webhook DOKU dan rute messages | 33 |
| `supabase-lib.test.ts` | `src/lib/supabase.ts` | 19 |
| **Total** | **116 lulus, 8 gagal** | **124** |

Coverage (9 berkas yang diinstrumentasi): *statement* 46,91%, *branch* 75,12%, *function* 54,9%. Berkas utama: `checkout/route.ts` 95,01%, `promo/validate/route.ts` 80,48%, `webhooks/doku/route.ts` 59,38%, `doku.ts` 46,23%, `orders/[invoice]/route.ts` 24,42%. Coverage lebih rendah daripada eksekusi sebelumnya (95,4%) karena kode baru menambah jalur SNAP DOKU dan pengecekan status yang belum diuji. Delapan test yang gagal sengaja ditulis sebagai perilaku yang seharusnya, sehingga kegagalannya membuktikan temuan W-01, W-02, W-03, W-07, W-10, dan W-13.

**Analisis statis (27 November 2026):** `tsc --noEmit` 0 galat; ESLint 10 error dan 20 peringatan; `npm audit` 1 kerentanan moderat (Next 16.4.4); 36 fungsi melebihi kompleksitas siklomatik 10 (tertinggi `webhooks/doku/route.ts`, 59).

**Otomasi E2E (Playwright, situs *live*):** `AUTO-01` muat beranda, `AUTO-02` sanitasi XSS pencarian, `AUTO-03` proteksi `/checkout` kosong; 3 dari 3 lulus (25 dan 27 November). `tests/rizzflow-tambahan.spec.ts` membantu `QTY-01`, `FLT-01`, `FLT-02`.

**Tambahan 4 Desember 2026 (basis path dan condition coverage).** `condition-coverage.test.ts` menambah 12 test (`CC-P1`–`CC-P5`, `CC-C4T`, `CC-C1T/C2T/C3T`, `CC-W1`–`CC-W5`): empat kondisi atomik `calculatePromoDiscount` diuji benar dan salah (V(G)=5, 5 jalur dasar) dan kondisi `verifyDokuWebhookSignature` diuji gaya MC/DC. Seluruh suite menjadi 136 test: **128 lulus, 8 gagal** (delapan kegagalan yang sama), branch coverage 75,68%. Keluaran: `whitebox-suite/hasil/vitest-run-2026-12-04.txt`. Angka 124 test di bagian lain adalah suite utama.

**Skrip mandiri:** `unit-tests/whitebox-promo.test.ts` menguji salinan `calculatePromoDiscount` (3 test, jalur *basis path*) dan tidak membutuhkan kode sumber RizzFlow.

### 6.4 Cara menjalankan

```bash
cd 03-whitebox-automation
npm install
npm run test:unit      # unit test mandiri (Vitest)
npm run test:e2e       # Playwright pada situs live
npm run test:keyword   # test case berbasis keyword (baca-saja, situs live)
```

Suite white box lengkap dijalankan di salinan proyek RizzFlow (langkah di `whitebox-suite/README.md`).

### 6.5 UAT, regresi, API, dan keamanan (catatan tambahan)

* **Kriteria penerimaan (UAT):** pengguna dapat menemukan produk, menambah ke keranjang, dan membuka halaman pembayaran tanpa bantuan. Ambang yang dipakai: keberhasilan tugas minimal 80% dan skor SUS minimal 68. Hasil: 11 dari 11 responden berhasil (100%) dan SUS 80,0, sehingga kriteria **terpenuhi**. Persetujuan (*sign-off*) pemilik diterima lewat balasan email 29 November 2026 ("Saya telah menerima hasil pengujian di atas."); bukti `01-rencana-pengujian/bukti-signoff-permohonan.png` dan `bukti-signoff-penerimaan.png`.
* **Regresi:** *suite* regresi adalah `AUTO-01`–`AUTO-03` (dijalankan 25 dan 27 November) ditambah pengujian ulang `SVC`, `NAV-05`, `NAV-08`, dan white box pada kode terbaru. *Retest* temuan yang diperbaiki pemilik: `INC-02` (`CNT-01`) diuji ulang 4 Desember 2026 dan berstatus Verified; temuan lain belum diperbaiki sehingga belum di-*retest*.
* **API:** endpoint (`checkout`, `promo/validate`, `orders/[invoice]`, `webhooks/doku`, `messages`) diuji pada level *route handler* dengan database dan gateway palsu (Bagian 6.3). Uji HTTP baca-saja ke situs *live* dilakukan 3 Desember 2026 setelah izin pemilik (`/api/orders/ABC-0000` 404; `/api/promo/validate` kode palsu ditolak dan `PROMO11` diterima; bukti `automation-whitebox/API-live_curl-promo-orders.png`); checkout dan webhook *live* tetap di luar izin.
* **Pemetaan keamanan (indikatif, OWASP Top 10 2021):** `W-01` A01 *Broken Access Control*; `W-03` dan `W-13` A04 *Insecure Design* (integritas pembayaran dan *replay*); `W-05` A05 *Security Misconfiguration*; `S-02` A06 *Vulnerable and Outdated Components*; XSS pada pencarian dan kolom kode (`SEC-03`, `AUTO-02`) aman (A03 *Injection*).
* **Prioritas perbaikan dan siklus hidup bug:** lihat `04-laporan-defect/Laporan_Defect_RizzFlow.md`, Bagian 4. Dua puluh temuan berstatus *New* dan `INC-02` *Verified*.

---

## 7. Tahap 4 — Pelaporan Temuan

Detail tiap temuan (langkah reproduksi, penyebab dugaan, saran, bukti) ada di `04-laporan-defect/Laporan_Defect_RizzFlow.md`. Total **22 temuan tercatat, 21 terbuka dan 1 Verified (`INC-02`)**: Kritis 2 (+1 bersyarat), Tinggi 2, Sedang 9 (8 terbuka), Rendah–Sedang 1, Rendah 7. Temuan terbaru, `INC-11` (Kritis), mengonfirmasi `W-01` lewat pengujian *live* `SEC-04` (10 Des 2026).

### A. Insiden black-box dan non-fungsional (10)

| ID | Test Case | Ringkasan | Severity | Status |
| :--- | :--- | :--- | :---: | :---: |
| **INC-01** | `PRD-04` | Menutup detail produk dengan `X` dari tab Katalog kembali ke *Home* dan menghapus filter. `STT-01` menambahkan: klik di luar modal juga ke *Home*, `Esc` tidak menutup modal. | Sedang | Open |
| **INC-02** | `CNT-01` | `og:url`, `og:image`, `twitter:image` di situs *live* menunjuk `http://localhost:3000`. | Sedang | **Verified** (diperbaiki pemilik, diuji ulang 4 Des 2026) |
| **INC-03** | `ACC-04` | 7 elemen (HP) dan 8 (desktop) berkontras rendah (3,2–3,58:1; batas AA 4,5:1). | Sedang | Open |
| **INC-04** | `CNT-04` | Tidak ada Syarat & Ketentuan maupun Kebijakan Privasi walau situs mengumpulkan email. | Sedang | Open |
| **INC-05** | `CRT-07` | Email 250 karakter diterima dan pesanan dibuat. | Rendah | Open |
| **INC-06** | `REL-01` | 404 bawaan berbahasa Inggris tanpa tautan kembali. | Rendah | Open |
| **INC-07** | `ACC-05` | Tombol ikon `(+)` 36×36 px, di bawah usulan 44 px. | Rendah | Open |
| **INC-08** | `CNT-02` | `<title>` berbeda dengan `og:title` dan `twitter:title`. | Rendah | Open |
| **INC-09** | `PRF-01` | Median LCP beranda Mobile 2,9 s (> 2,5 s) karena *element render delay*. | Sedang | Open |
| **INC-10** | `PRF-01` | Thumbnail PNG sekitar 1,9 MB; total transfer sekitar 2,5 MB. | Sedang | Open |

### B. Temuan white box sisi server (8 terbuka)

| ID | Ringkasan (lingkungan simulasi) | Severity | Saran |
| :--- | :--- | :---: | :--- |
| **W-01** | Cek pesanan publik tanpa autentikasi mengembalikan email pembeli; invoice berpola waktu; kode layanan kustom `KST-####` (9.000 kemungkinan) membocorkan data klien. | **Kritis** | Data minimal dan token acak panjang. |
| **W-02** | Kolom `order_items`: kode `price_at_purchase`, skema `unit_price NOT NULL`; galat insert tidak dicek (termasuk jalur pesanan gratis). | **Tinggi** | Samakan kolom; periksa galat. |
| **W-03** | *Webhook* tidak membandingkan nominal dengan `final_amount`. | **Tinggi** | Tolak bila nominal berbeda. |
| **W-05** | Mode simulasi menerima header `SIMULATION_BYPASS` tanpa verifikasi (ditolak pada mode produksi). | **Kritis** *(bila env salah)* | Nonaktifkan di produksi. |
| **W-07** | Jumlah barang boleh pecahan dan tanpa batas atas; skema `INTEGER`. | Sedang | Bilangan bulat dengan batas atas. |
| **W-10** | Kode promo yang dipakai tidak disimpan ke `promo_code_used`. | Rendah | Simpan saat insert. |
| **W-12** | Panjang email tidak dibatasi (terlihat juga pada `CRT-07`). | Rendah | Maksimal 254 karakter. |
| **W-13** | *Webhook* menerima `Request-Timestamp` lama (2020) dengan tanda tangan valid (rentan *replay*). | Sedang | Tolak timestamp di luar jendela (mis. 5 menit). |

Lima temuan dari kode lama tidak lagi terbukti pada kode terbaru: `W-04` (update kini bersyarat `PENDING`), `W-06` (satu fungsi hitung diskon), `W-08`, `W-09`, `W-11`.

### C. Analisis statis (3)

| ID | Alat | Ringkasan | Severity |
| :--- | :--- | :--- | :---: |
| **S-01** | ESLint | 10 error (9 `react-hooks/set-state-in-effect`, 1 `purity`) dan 20 peringatan (13 `no-img-element`, 7 `no-unused-vars`). | Rendah–Sedang |
| **S-02** | `npm audit` | 1 kerentanan moderat pada `next` 16.4.4 (empat *advisory*; fitur tidak dipakai); perbarui ke 16.4.6. | Rendah |
| **S-03** | ESLint `complexity` | 36 fungsi di atas ambang 10 (tertinggi 59 pada `webhooks/doku/route.ts`). | Sedang |

### D. Deviasi dari rencana dan keterbatasan

1. Partisipan usability naik dari rencana 5–10 menjadi 11 responden (keberhasilan tugas 100%, SUS 80,0).
2. `USB-02` disesuaikan dengan antarmuka *live* (pemesanan jasa kustom lewat *Diskusi via WhatsApp*).
3. Sebagian *test case* dijalankan otomatis (Playwright dan Chromium *headless*) untuk keterulangan.
4. Hanya `CRT-10` yang masih Blocked (batas izin, Bagian 4.1). `PRM-01`–`03` dibuka 3 Des setelah kode promo dari pemilik. `SEC-04` dibuka & dieksekusi 10 Des dengan kode uji `KST-2437` — hasil Fail (`INC-11`). `PRF-06` (load test ringan) dieksekusi hari yang sama, izin tambahan pemilik — hasil Pass.
5. Tujuh *test case* ditambahkan atas masukan QA dan izin tambahan (`PRM`, `QTY`, `FLT`, `PRF-06`).
6. Kode sumber berubah 22 Nov 2026; white box, analisis statis, `SVC`, `NAV-05`, `NAV-08` dijalankan ulang. Kesamaan dengan kode *live* tidak bisa dibuktikan langsung dari lingkungan penguji.
7. Tidak mencakup uji beban penuh/*stress test*, penetrasi aktif, transaksi nyata, modul admin — kecuali `PRF-06` (load test ringan, izin tambahan).
8. Katalog *live* bertambah 3→4 produk sejak 23 Nov 2026 (*Undangan Pernikahan Digital Eksklusif*, Rp155.000). Kolom *Hasil Aktual* yang tertulis "3 produk" mengacu ke 23 Nov; bukti 3 Des memakai katalog 4 produk. Tombol tambah keranjang kini *Tambah ke Keranjang* (bukan `+`); locator Playwright sudah disesuaikan, belum dijalankan ulang.
9. SUS: responden `R02`, `R03`, `R11` menjawab semua butir nilai 5 (skor 50) — pola seragam, dicatat sebagai batasan data. Rata-rata dengan ketiganya 80,0; tanpa ketiganya 91,3.

---

## 8. Validasi Praktisi QA

* **Narasumber:** Maulida Rizki (dipanggil Riris), QA Engineer (perbankan), wawancara 27 November 2026; seluruh isi diketik langsung oleh narasumber pada berkas Word. Catatan lengkap: `04-laporan-defect/Wawancara_Validasi_QA_RizzFlow-v2_Terisi.docx`.
* **Masukan dan tindak lanjut (27 November 2026):**
  1. Kombinasi pengujian (*black-box* berkeyword, white box, usability SUS, performa, otomasi) dinilai selaras dengan praktik QA untuk aplikasi web berskala kecil-menengah.
  2. Kalibrasi *severity*: `W-01` dinaikkan dari Tinggi menjadi **Kritis**; `W-03` dari Sedang menjadi **Tinggi**; `W-02` dipertahankan Tinggi; `W-05` tetap Kritis bersyarat (bila env salah).
  3. Skenario yang terlewat ditambahkan sebagai enam *test case* (Bagian 6.2, baris Masukan QA): kode promo (`PRM-01`–`03`, dieksekusi 3 Desember 2026), ubah kuantitas (`QTY-01`), kombinasi filter (`FLT-01`, `FLT-02`).

### Kesimpulan

* Fungsi inti dan *usability* berjalan baik: pass rate *black-box* **88,9%** (72/81 dieksekusi), SUS **80,0** (11 responden), kompatibilitas 100%, regresi E2E 3/3.
* Risiko terbesar di sisi server, dan kini **terkonfirmasi lewat pengujian *live*** (`SEC-04`/`INC-11`, 10 Des 2026): endpoint cek pesanan publik membocorkan nama dan email pembeli.

**Prioritas perbaikan untuk pemilik:**

1. **Keamanan & integritas data** (`W-01`/`INC-11`, `W-02`, `W-03`, `W-05`, `W-13`) — batasi data endpoint cek pesanan, samakan skema `order_items`, verifikasi nominal & usia *webhook*, nonaktifkan *bypass* simulasi di produksi.
2. **Performa & aksesibilitas** (`INC-09`, `INC-10`, `INC-03`) — kompres thumbnail PNG ke WebP, naikkan kontras teks hijau muda.
3. **Navigasi & kelengkapan informasi** (`INC-01`, `INC-02`, `INC-04`) — perbaiki penutupan detail produk, tambahkan T&C/Kebijakan Privasi.
4. **Validasi input** (`INC-05`, `W-07`, `W-10`, `W-12`) & **kualitas kode** (`S-01`–`S-03`).

---

## 9. Referensi

1. **ISO/IEC/IEEE 29119-5:2024**, *Software and systems engineering — Software testing — Part 5: Keyword-driven testing*, Dec. 2024.
2. S. Gidvarowart *et al.*, “Automated API testing with Karate framework: A case study of an online assessment web application,” in *Proc. 20th Int. Joint Conf. Comput. Sci. Softw. Eng. (JCSSE)*, 2023, pp. 309–314, doi: `10.1109/JCSSE58229.2023.10202050`.
3. M. Leotta, B. García, F. Ricca, and J. Whitehead, “Challenges of end-to-end testing with Selenium WebDriver and how to face them: A survey,” in *Proc. IEEE 16th Int. Conf. Softw. Testing, Verification Validation (ICST)*, 2023, pp. 339–350, doi: `10.1109/ICST57152.2023.00039`.
4. N. Wehner *et al.*, “A vital improvement? Relating Google’s Core Web Vitals to actual web QoE,” in *Proc. 14th Int. Conf. Quality of Multimedia Experience (QoMEX)*, 2022, pp. 1–6, doi: `10.1109/QoMEX55416.2022.9900881`.
5. R. Ismailova and Y. Inal, “Comparison of online accessibility evaluation tools: An analysis of tool effectiveness,” *IEEE Access*, vol. 10, pp. 58233–58239, 2022, doi: `10.1109/ACCESS.2022.3179375`.

Tangkapan layar halaman sumber rujukan 1–5 ada di `05-bukti-pengujian/referensi/`.

---

## 10. Kelengkapan Bukti Screenshot

Kolom *Status & Bukti* pada Excel hanya menyebut berkas yang benar-benar ada di `05-bukti-pengujian/`. Bukti tersedia untuk **84 dari 85 baris** (termasuk `SEC-04` — `evidence/SEC-04_hasil.jpg`, `evidence/SEC-04_network.jpg` — dan `PRF-06` — `evidence/PRF-06_terminal.png`, `evidence/PRF-06_hasil-load-test-ringan.json` — yang dieksekusi 10 Desember 2026) termasuk 8 uji ulang lokal `NAV-05`, `NAV-08`, `SVC-01`–`06` pada kode terbaru; seluruh rujukan di Excel sudah dicek ada di folder. Satu baris Blocked (`CRT-10`) memang tidak punya bukti. **seluruh test case yang dieksekusi sudah punya bukti (sebagian masih berkas teks)**; hasilnya tercatat pada kolom *Hasil Aktual*.

| Prioritas | ID |
| :--- | :--- |

Berkas bukti memakai penamaan `<ID>_<keterangan>.png`. Catatan eksekusi langsung pada situs *live* oleh Dhemes ada di `05-bukti-pengujian/evidence/hasil_dhemes.md` dan memakai penomoran awal untuk `CRT`, `ACC`, dan `SEC`; tabel pemetaannya ada di bagian atas berkas itu. Berkas `*_lokal`, `evidence-*`, dan `SVC-*`/`NAV-*` berasal dari instans lokal atau terminal otomasi.

---

## 11. Kesesuaian dengan Modul 1–16

Penilaian jujur terhadap isi repositori per modul. **Selesai** berarti ada artefak dan hasilnya. **Selesai (lingkup izin)** berarti seluruh yang boleh diuji sudah dikerjakan; bagian materi yang tersisa dilarang oleh izin tertulis pemilik. **Sebagian** berarti masih ada bagian yang bisa dikerjakan tetapi belum.

| Pertemuan | Materi | Status | Bukti di repositori | Yang belum / catatan |
| :---: | :--- | :---: | :--- | :--- |
| 1 | Pengantar Testing dan QA | Selesai | Bagian 1 dan 4.1–4.2 | - |
| 2 | Tahapan Testing dan QA | Selesai | Bagian 3 dan 4 | - |
| 3 | Strategi pengujian (White Box) | Selesai | Bagian 6.3; `whitebox-suite/` (statement, branch, function coverage; *basis path* V(G)=5 dan *condition coverage* `calculatePromoDiscount`; MC/DC `verifyDokuWebhookSignature`; 12 test `CC-*`, hasil `hasil/vitest-run-2026-12-04.txt`) | *Basis path* penuh baru untuk dua fungsi murni di `doku.ts`; fungsi besar lain (mis. `CheckoutPage`) belum |
| 4 | Black Box dan Gray Box | Selesai | Bagian 5; Excel (EP, BVA, *Decision Table*, *Error Guessing*); *State transition* pada sheet *Uji Tambahan (STT)* (`STT-01`, `STT-02`); *use case* alur beli (`AUTO-01`–`03`, `CRT`) | Uji lokal dengan akses kode sumber pemilik adalah *gray box*; uji di situs *live* tanpa kode adalah *black box* |
| 5 | Unit Testing | Selesai | 124 test Vitest (116 Pass, 8 Fail) | Komponen React belum punya unit test |
| 6 | Integration Testing | Selesai (lingkup izin) | Test integrasi route, Supabase palsu, *mock* DOKU (stub dan driver) | Belum ada integrasi ke database atau sandbox DOKU nyata (izin) |
| 7 | Fungsional dan Non-Fungsional | Selesai | Bagian 5 dan 6.2 (ISO 25010) | - |
| 8 | System Testing | Selesai (lingkup izin) | 82 test case sistem (fungsional, usability, kompatibilitas, keamanan dasar, performa termasuk `PRF-06`) | *Load* penuh/*stress*, dan *recovery testing* tidak dilakukan (di luar izin); load test ringan (`PRF-06`) dilakukan dengan izin tambahan |
| 9 | UAT | Selesai | Usability 11 responden, SUS 80,0; kriteria penerimaan (6.5); *sign-off* pemilik: `01-rencana-pengujian/bukti-signoff-permohonan.png`, `bukti-signoff-penerimaan.png` (balasan Faris Maulana, 29 Nov 2026) | Tanda tangan formal tidak diminta dosen; persetujuan berupa balasan email |
| 10 | Otomatisasi | Selesai | Playwright `AUTO-01`–`03` dan 5 test case berbasis *keyword* (`keywords/keywords.ts`, `tests/keyword-driven.spec.ts`); Vitest 136 test; hasil 5 dari 5 lulus (5 Des 2026): `05-bukti-pengujian/automation-whitebox/RUN-keyword-driven.png` | *Keyword* `RemoveFromCart`, `StartCheckout`, `CheckOrderCode` belum dikodekan (checkout di luar izin) |
| 11 | Regresi | Selesai | `AUTO-01`–`03` dua kali; uji ulang pada kode terbaru; *retest* `CNT-01` setelah pemilik memperbaiki `INC-02` (4 Des 2026, Verified) | *Retest* temuan lain dilakukan setelah pemilik memperbaikinya |
| 12 | API Testing | Selesai (lingkup izin) | Test *route handler* (checkout, promo, orders, webhook, messages) dan uji API live baca-saja dengan `curl` pada 3 Desember 2026 (`/api/orders/ABC-0000` 404, `/api/promo/validate` kode palsu ditolak dan `PROMO11` diterima; bukti `05-bukti-pengujian/automation-whitebox/API-live_curl-promo-orders.png`) | Skrip `rizzflow-api-live.spec.ts` belum dijalankan; uji API lain pada situs live (checkout, webhook) di luar izin |
| 13 | Performa | Selesai (lingkup izin) | Lighthouse (3 kali), *Slow 4G*, ukuran jaringan (`PRF-01`–`05`); load test ringan `PRF-06` (30 permintaan/menit, izin tambahan, 10 Des 2026, Pass) | Uji beban penuh (mis. JMeter berskala besar) tidak dilakukan (izin) |
| 14 | Keamanan | Selesai (lingkup izin) | `SEC-01`–`04` (termasuk `SEC-04` dengan kode uji `KST-2437`, izin tambahan, 10 Des 2026 — Fail, `INC-11`), white box (`W-01`, `W-03`, `W-05`, `W-13`), `npm audit`, pemetaan OWASP | Tidak ada *penetration test* aktif (izin) |
| 15 | Manajemen Bug | Selesai | `04-laporan-defect/` (severity, prioritas, siklus hidup, langkah reproduksi, saran) | 21 temuan *New*; `INC-02` sudah *Verified* (4 Des 2026); sisanya berlanjut setelah pemilik menindaklanjuti |
| 16 | Dokumentasi Pengujian | Selesai | README (rencana, kriteria masuk/keluar, jadwal, risiko, keterlacakan, laporan), Excel, bukti | Bukti gambar lengkap untuk seluruh test case yang dieksekusi (Bagian 10) |

**Kesimpulan penilaian:**

* Semua 16 modul sudah punya padanan pekerjaan di repositori — berstatus Selesai atau Selesai (lingkup izin).
* Bagian yang tidak dikerjakan (uji beban penuh/*stress*, transaksi nyata, *penetration test*, API *live* checkout/webhook) dilarang izin tertulis pemilik, dicatat sebagai batasan.
* Modul 9 (UAT): dilengkapi bukti *sign-off* balasan email pemilik.
* Modul 13 & 14: dilengkapi `PRF-06` (load test ringan) dan `SEC-04` (cek pesanan, kode uji asli) — dieksekusi 10 Desember 2026 dengan izin tertulis tambahan.
