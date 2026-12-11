# 🐛 Laporan Bug & Temuan Pengujian (Bug Report) — Website RizzFlow

**Objek Uji:** Website RizzFlow (`https://rizzflow-theta.vercel.app/`)  
**Standar Acuan:** ISO/IEC/IEEE 29119-5:2024  
**Versi Laporan:** 1.6 (28 November 2026)  
**Tim Penguji (Kelompok 3 — Teknik Informatika, Universitas Pamulang):**
* Azaria Bunga (`231011400808`)
* Bagus Saputro (`231011402742`)
* Dhemes Ichsan Ramadhani (`231011401260`)
* Dika Chafizh Hizbulloh (`231011400064`)

**Repositori:** [https://github.com/dikachafidh/Kelompok-3-Testing-QA](https://github.com/dikachafidh/Kelompok-3-Testing-QA)

---

## 📊 Ringkasan Temuan Keseluruhan (22 Temuan Tercatat: 21 Terbuka, 1 Verified)

| Kategori Pengujian | Rentang ID | Jumlah Terbuka | Sebaran Severity | Status |
| :--- | :--- | :---: | :--- | :---: |
| **Insiden Black-Box & Non-Fungsional** | `INC-01` – `INC-11` | 11 (10 terbuka, `INC-02` Verified) | Kritis (1), Sedang (6), Rendah (4) | 10 Open, 1 Verified |
| **Temuan White-Box (Unit & API Test)** | `W-01`, `W-02`, `W-03`, `W-05`, `W-07`, `W-10`, `W-12`, `W-13` | 8 | Kritis (1), Kritis bila env salah (1), Tinggi (2), Sedang (2), Rendah (2) | Open |
| **Temuan Analisis Statis Kode** | `S-01` – `S-03` | 3 | Sedang (1), Rendah–Sedang (1), Rendah (1) | Open |
| **Total Temuan Tercatat** | | **22** (21 terbuka + 1 Verified) | **Kritis (2+1 bersyarat), Tinggi (2), Sedang (9; 8 terbuka), Rendah–Sedang (1), Rendah (7)** | **21 Open, 1 Verified** |

Lima temuan white box dari kode lama (`W-04`, `W-06`, `W-08`, `W-09`, `W-11`) tidak lagi terbukti pada kode terbaru (diperbarui pemilik pada 22 November 2026); lihat Bagian 2.

> **Catatan Lingkungan & Etika:** Seluruh pengujian langsung pada situs *live* dilakukan berdasarkan izin tertulis dari pemilik RizzFlow (Faris Maulana, 22 November 2026). Pengujian *white-box* dan analisis statis dieksekusi pada lingkungan simulasi lokal tanpa menggunakan situs produksi.

---

## 1. Daftar Insiden Black-Box & Non-Fungsional (`INC-01` s.d. `INC-10`)

### `INC-01` — Tutup Detail Produk Mengembalikan Pengguna ke Home dan Menghapus Filter
* **Test Case Terkait:** `PRD-04`
* **Modul:** Navigasi / Detail Produk
* **Severity:** Sedang
* **Prioritas:** Sedang
* **Status (siklus hidup bug):** New (dilaporkan ke pemilik, menunggu penugasan)
* **Deskripsi Masalah:** Menutup modal/panel detail produk menggunakan tombol `X` saat berada di tab **Katalog** mengembalikan pengguna ke halaman **Home** dan mereset filter kategori yang sedang aktif.
* **Langkah Reproduksi:**
  1. Buka tab **Katalog** di RizzFlow.
  2. Pilih salah satu filter kategori (misalnya **E-Book**).
  3. Klik salah satu kartu produk untuk membuka modal detail produk.
  4. Klik tombol tutup (`X`) pada modal detail produk.
* **Hasil yang Diharapkan:** Modal detail tertutup dan pengguna tetap berada di tab **Katalog** dengan posisi *scroll* dan filter kategori yang sama.
* **Hasil Aktual:** Modal tertutup, tetapi halaman berpindah ke tab **Home** dan filter kategori hilang.
* **Analisis Penyebab (Dugaan):** Fungsi `closeOverlayCleanly` memanggil `history.back()`, lalu *handler* `popstate` mendeteksi overlay sudah tertutup dan mengatur ulang tab aktif kembali ke `Home`.
* **Bukti:** belum ada berkas screenshot di repositori; hasil tercatat pada kolom Hasil Aktual di `02-test-cases/Lampiran_2_Daftar_Test_Case_RizzFlow.xlsx` (screenshot perlu dilengkapi, lihat README bagian 10)

---

> **Uji tambahan `STT-01` (3 Desember 2026, situs live):** klik di luar modal juga mengembalikan pengguna ke *Home*; tombol `Esc` tidak menutup modal; tombol Back browser hanya menutup modal detail produk dan tetap di Katalog dengan filter E-Book. Bukti: `evidence/STT-01_*.png`.


### `INC-02` — Metadata Berbagi Sosial Menunjuk ke `localhost:3000` pada Situs Live
* **Test Case Terkait:** `CNT-01`
* **Modul:** Konten & Teknis (SEO / Open Graph)
* **Severity:** Sedang
* **Prioritas:** Tinggi
* **Status (siklus hidup bug):** **Verified** (diperbaiki pemilik; diuji ulang tim pada 4 Des 2026: `og:url` = `https://rizzflow-theta.vercel.app`, `og:image` dan `twitter:image` = `https://rizzflow-theta.vercel.app/logo.jpg`; bukti `evidence/CNT-01_og-url.png`, `CNT-01_og-image.png`, `CNT-01_twitter-image.png`). Temuan awal 23 Nov 2026 tetap dicatat di bawah.
* **Deskripsi Masalah:** Tag metadata `og:url`, `og:image`, dan `twitter:image` pada situs produksi masih mengarah ke alamat pengembangan lokal (`http://localhost:3000`).
* **Langkah Reproduksi:**
  1. Buka situs *live* `https://rizzflow-theta.vercel.app/`.
  2. Periksa kode sumber halaman (*View Page Source*) atau inspeksi elemen `<head>`.
  3. Cari tag meta `og:url`, `og:image`, dan `twitter:image`.
* **Hasil yang Diharapkan:** Seluruh metadata URL dan gambar menunjuk ke domain produksi (`https://rizzflow-theta.vercel.app/`).
* **Hasil Aktual:** `og:url` bernilai `http://localhost:3000`, sedangkan `og:image` dan `twitter:image` bernilai `http://localhost:3000/logo.jpg`, sehingga pratinjau tautan gagal memuat gambar saat dibagikan.
* **Saran Perbaikan:** Perbarui variabel lingkungan `NEXT_PUBLIC_APP_URL` atau konfigurasi `metadataBase` ke domain produksi.
* **Bukti:** belum ada berkas screenshot di repositori; hasil tercatat pada kolom Hasil Aktual di `02-test-cases/Lampiran_2_Daftar_Test_Case_RizzFlow.xlsx` (screenshot perlu dilengkapi, lihat README bagian 10)

---

### `INC-03` — Rasio Kontras Teks Rendah di Bawah Standar WCAG AA
* **Test Case Terkait:** `ACC-04`
* **Modul:** Aksesibilitas
* **Severity:** Sedang
* **Prioritas:** Sedang
* **Status (siklus hidup bug):** New (dilaporkan ke pemilik, menunggu penugasan)
* **Deskripsi Masalah:** Ditemukan elemen teks berwarna hijau muda (`#6b9071`) di atas latar terang dengan rasio kontras hanya `3,2:1` hingga `3,58:1` (di bawah ambang batas minimal WCAG 2.1 AA sebesar `4,5:1` untuk teks normal).
* **Langkah Reproduksi:**
  1. Buka halaman **Beranda** dan **Katalog** pada tampilan *mobile* maupun *desktop*.
  2. Jalankan audit aksesibilitas menggunakan `axe-core` atau Chrome DevTools.
* **Hasil yang Diharapkan:** Seluruh teks normal memiliki rasio kontras minimal `4,5:1`.
* **Hasil Aktual:** Audit `axe-core` mencatat 7 elemen pelanggaran (`serious`) pada tampilan HP dan 7–8 elemen pada tampilan *desktop* di beranda dan katalog.
* **Saran Perbaikan:** Gelapkan warna teks hijau sekunder agar mencapai rasio kontras $\ge 4,5:1$.
* **Bukti:** `05-bukti-pengujian/evidence/ACC-04_lighthouse-skor96-kontras-subjudul.png`, `ACC-04_kontras-kartu-produk.png`, `ACC-04_kontras-footer.png`

---

### `INC-04` — Belum Tersedia Halaman Syarat & Ketentuan Maupun Kebijakan Privasi
* **Test Case Terkait:** `CNT-04`
* **Modul:** Konten & Kepatuhan
* **Severity:** Sedang
* **Prioritas:** Tinggi
* **Status (siklus hidup bug):** New (dilaporkan ke pemilik, menunggu penugasan)
* **Deskripsi Masalah:** Situs mengumpulkan alamat email pembeli saat *checkout* dan menampilkan klaim *"Garansi 100%"* serta *"Layanan Resmi"*, namun belum menyediakan dokumen **Syarat & Ketentuan** maupun **Kebijakan Privasi**.
* **Langkah Reproduksi:**
  1. Periksa bagian **Beranda**, **Footer**, halaman **Layanan**, dan alur **Checkout**.
  2. Cari tautan atau halaman yang memuat Syarat & Ketentuan serta Kebijakan Privasi.
* **Hasil yang Diharapkan:** Tersedia tautan dan halaman khusus untuk Syarat & Ketentuan serta Kebijakan Privasi yang menjelaskan pengelolaan data email dan ketentuan garansi.
* **Hasil Aktual:** Penjelasan garansi tersedia di tab detail produk dan FAQ, tetapi tautan/halaman Syarat & Ketentuan serta Kebijakan Privasi tidak ditemukan (`false`).
* **Bukti:** belum ada berkas screenshot di repositori; hasil tercatat pada kolom Hasil Aktual di `02-test-cases/Lampiran_2_Daftar_Test_Case_RizzFlow.xlsx` (screenshot perlu dilengkapi, lihat README bagian 10)

---

### `INC-05` — Input Email 250 Karakter Diterima Tanpa Batas Panjang di Checkout
* **Test Case Terkait:** `CRT-07`
* **Modul:** Keranjang & Checkout
* **Severity:** Rendah
* **Prioritas:** Rendah
* **Status (siklus hidup bug):** New (dilaporkan ke pemilik, menunggu penugasan)
* **Deskripsi Masalah:** Kolom input alamat email pada halaman *checkout* menerima masukan sepanjang 250 karakter dan tetap membuat pesanan baru tanpa validasi batas panjang maksimum.
* **Langkah Reproduksi:**
  1. Tambahkan produk ke keranjang dan buka halaman **Checkout**.
  2. Masukkan alamat email valid sepanjang 250 karakter pada kolom email.
  3. Klik tombol **Bayar**.
* **Hasil yang Diharapkan:** Input yang melebihi batas panjang wajar (standar RFC 5321 maksimal 254 karakter) ditolak dengan pesan validasi yang jelas.
* **Hasil Aktual:** Input 250 karakter diterima di sisi UI maupun server dan menghasilkan 1 pesanan baru.
* **Bukti:** `05-bukti-pengujian/evidence/CRT-07_email-250-karakter.png`, `05-bukti-pengujian/evidence/CRT-07_email-abcd.png`, `05-bukti-pengujian/evidence/CRT-07_email-kosong.png`

---

### `INC-06` — Halaman 404 Bawaan Bahasa Inggris Tanpa Tautan Kembali ke Beranda
* **Test Case Terkait:** `REL-01`
* **Modul:** Reliabilitas / Penanganan Galat
* **Severity:** Rendah
* **Prioritas:** Rendah
* **Status (siklus hidup bug):** New (dilaporkan ke pemilik, menunggu penugasan)
* **Deskripsi Masalah:** Mengakses rute URL yang tidak terdaftar menampilkan halaman *error* 404 bawaan Next.js dalam bahasa Inggris tanpa tombol navigasi kembali ke beranda.
* **Langkah Reproduksi:**
  1. Buka URL acak yang tidak ada, misalnya `https://rizzflow-theta.vercel.app/halaman-tidak-ada`.
* **Hasil yang Diharapkan:** Menampilkan halaman 404 kustom berbahasa Indonesia yang ramah pengguna beserta tombol kembali ke beranda.
* **Hasil Aktual:** Menampilkan teks standar `"404 | This page could not be found."` tanpa tautan kembali (`false`).
* **Bukti:** belum ada berkas screenshot di repositori; hasil tercatat pada kolom Hasil Aktual di `02-test-cases/Lampiran_2_Daftar_Test_Case_RizzFlow.xlsx` (screenshot perlu dilengkapi, lihat README bagian 10)

---

### `INC-07` — Ukuran Target Sentuh Tombol Ikon (+) di Bawah Usulan 44x44 px
* **Test Case Terkait:** `ACC-05`
* **Modul:** Aksesibilitas / Antarmuka Mobile
* **Severity:** Rendah
* **Prioritas:** Rendah
* **Status (siklus hidup bug):** New (dilaporkan ke pemilik, menunggu penugasan)
* **Deskripsi Masalah:** Tiga tombol ikon tambah ke keranjang (`+`) pada kartu produk di beranda memiliki dimensi `36x36 px`, di bawah usulan ukuran target sentuh nyaman sebesar `44x44 px` (meskipun masih di atas batas minimum WCAG 2.2 sebesar `24x24 px`).
* **Langkah Reproduksi:**
  1. Buka halaman beranda pada viewport perangkat seluler.
  2. Inspeksi dimensi elemen tombol `+` pada masing-masing kartu produk.
* **Hasil yang Diharapkan:** Area target sentuh tombol minimal `44x44 px` untuk kenyamanan interaksi layar sentuh.
* **Hasil Aktual:** Seluruh 3 tombol ikon berukuran `36x36 px` (atribut `aria-label` sudah tersedia).
* **Bukti:** belum ada berkas screenshot di repositori; hasil tercatat pada kolom Hasil Aktual di `02-test-cases/Lampiran_2_Daftar_Test_Case_RizzFlow.xlsx` (screenshot perlu dilengkapi, lihat README bagian 10)

---

### `INC-08` — Ketidakkonsistenan Teks `<title>` dengan `og:title` dan `twitter:title`
* **Test Case Terkait:** `CNT-02`
* **Modul:** Konten & Teknis (SEO)
* **Severity:** Rendah
* **Prioritas:** Rendah
* **Status (siklus hidup bug):** New (dilaporkan ke pemilik, menunggu penugasan)
* **Deskripsi Masalah:** Judul tab browser (`<title>`) pada situs *live* berbeda redaksinya dengan judul pada metadata berbagi media sosial (`og:title` dan `twitter:title`).
* **Langkah Reproduksi:**
  1. Periksa tag `<title>`, `og:title`, dan `twitter:title` pada kode sumber beranda situs *live*.
* **Hasil yang Diharapkan:** Judul halaman dan judul metadata berbagi konsisten.
* **Hasil Aktual:** `<title>` berisi `'RizzFlow — Toko Produk Digital, E-Book, Template & Layanan Kustom'`, sedangkan `og:title` dan `twitter:title` berisi `'RizzFlow — Toko Produk Digital & Layanan Kustom Instan'`.
* **Bukti:** belum ada berkas screenshot di repositori; hasil tercatat pada kolom Hasil Aktual di `02-test-cases/Lampiran_2_Daftar_Test_Case_RizzFlow.xlsx` (screenshot perlu dilengkapi, lihat README bagian 10)

---

### `INC-09` — Nilai Largest Contentful Paint (LCP) Beranda Mobile Melebihi Ambang 2,5 Detik
* **Test Case Terkait:** `PRF-01`
* **Modul:** Performa (Core Web Vitals)
* **Severity:** Sedang
* **Prioritas:** Sedang
* **Status (siklus hidup bug):** New (dilaporkan ke pemilik, menunggu penugasan)
* **Deskripsi Masalah:** Pengukuran Google Lighthouse 13.5.0 mode Mobile (4 percobaan) menghasilkan median LCP sebesar **2,9 detik**, melewati batas ideal *Core Web Vitals* ($\le 2,5\text{ detik}$).
* **Langkah Reproduksi:**
  1. Buka situs *live* di Google Chrome Incognito tanpa ekstensi.
  2. Jalankan Lighthouse audit kategori *Performance* mode *Mobile* sebanyak 4 kali.
* **Hasil yang Diharapkan:** Median LCP $\le 2,5\text{ detik}$ dan CLS $\le 0,1$.
* **Hasil Aktual:** LCP tercatat `2,9 s / 2,9 s / 1,1 s / 2,9 s` (median `2,9 s`; gagal di 3 dari 4 percobaan). Hambatan utama berasal dari *element render delay* (`1,4–2,2 s`), bukan respons server (TTFB `39–94 ms`). Nilai CLS tetap `0`.
* **Bukti:** `05-bukti-pengujian/lighthouse/PRF-01_gambar-4.2.9.jpg`, `05-bukti-pengujian/lighthouse/PRF-01_run1.json`, `PRF-01_run2.json`, `PRF-01_run3.json`

---

### `INC-10` — Ukuran File Gambar Thumbnail PNG Terlalu Besar (~1,9 MB)
* **Test Case Terkait:** `PRF-01` (serta terkonfirmasi pada `PRF-03` & `PRF-04`)
* **Modul:** Performa / Optimasi Aset
* **Severity:** Sedang
* **Prioritas:** Sedang
* **Status (siklus hidup bug):** New (dilaporkan ke pemilik, menunggu penugasan)
* **Deskripsi Masalah:** Salah satu aset gambar thumbnail produk menggunakan format PNG tidak terkompresi (`thumb_1793719784505_ChatGP...png`) berukuran **1.905 kB (~1,9 MB)**, menyebabkan total transfer halaman awal mencapai `2,4–2,5 MB` dan memperlambat waktu muat penuh pada jaringan *Slow 4G* hingga `27,89 detik`.
* **Langkah Reproduksi:**
  1. Buka Chrome DevTools tab **Network** dengan opsi *Disable cache* aktif.
  2. Muat ulang halaman beranda dan urutkan permintaan berdasarkan ukuran (*Size*).
* **Hasil yang Diharapkan:** Ukuran aset gambar teroptimasi (WebP/JPEG) sehingga total transfer halaman $\le 2\text{ MB}$.
* **Hasil Aktual:** File PNG tunggal memakan ~1,9 MB; Lighthouse memperkirakan penghematan sebesar `1.926 KiB` jika gambar dioptimalkan.
* **Bukti:** `05-bukti-pengujian/evidence/PRF-03_network-size.png`, `05-bukti-pengujian/lighthouse/PRF-01_run3.json`

---

### `INC-11` — Endpoint Cek Pesanan Publik Mengembalikan Nama dan Email Pembeli (Konfirmasi Black-Box atas `W-01`)
* **Test Case Terkait:** `SEC-04`
* **Modul:** Keamanan Dasar (Non-Intrusif)
* **Severity:** Kritis
* **Prioritas:** Tinggi
* **Status (siklus hidup bug):** New (dikonfirmasi langsung di situs *live* 10 Des 2026; sebelumnya hanya temuan analisis kode `W-01`)
* **Deskripsi Masalah:** Fitur publik "Cek Pesanan" (tanpa autentikasi) hanya memerlukan kode pesanan (`KST-####`, 9.000 kemungkinan) untuk membuka data. Pengujian dengan kode pesanan uji asli `KST-2437` (izin tertulis Faris Maulana, balasan email 9 Des 2026) membuktikan bahwa respons `GET /api/messages?order_code=KST-2437` mengembalikan seluruh objek pesanan tanpa penyaringan field, termasuk `customer_name` ("Azaria") dan `customer_email` ("azariabunga502@gmail.com"), bukan hanya status dan isi pesanan. Ini melampaui hasil yang diharapkan skenario `SEC-04` ("hanya data pesanan itu yang tampil; tidak ada data pribadi berlebihan") dan membuktikan secara *live* risiko yang sebelumnya hanya ditemukan lewat inspeksi kode (`W-01`).
* **Langkah Reproduksi:**
  1. Buka situs *live* `https://rizzflow-theta.vercel.app/` pada tab **Layanan** → **Cek Pesanan**.
  2. Masukkan kode pesanan uji `KST-2437` (kode uji resmi yang diberikan pemilik).
  3. Buka DevTools tab **Network**, cari permintaan ke `api/messages?order_code=KST-2437`, lihat tab **Response**.
* **Hasil yang Diharapkan:** Hanya data pesanan (status, produk, QRIS) yang tampil; tidak ada data pribadi pembeli yang berlebihan.
* **Hasil Aktual:** Respons JSON memuat `customer_name`, `customer_email`, `invoice_number` lengkap, dan `qris_string` penuh — seluruh objek pesanan tanpa penyaringan field, dapat diakses siapa pun yang mengetahui/menebak kode pesanan.
* **Saran Perbaikan:** Samakan dengan saran `W-01` — batasi field yang dikembalikan endpoint publik (jangan sertakan `customer_name`/`customer_email`), dan pertimbangkan token akses acak yang panjang selain kode `KST-####` yang mudah ditebak.
* **Bukti:** `05-bukti-pengujian/evidence/SEC-04_hasil.jpg`, `05-bukti-pengujian/evidence/SEC-04_network.jpg`

---

## 2. Daftar Temuan White-Box Sisi Server (`W-01` s.d. `W-13`)

Temuan berikut ditemukan melalui pengujian *unit* dan integrasi API menggunakan **Vitest** pada lingkungan simulasi lokal, dijalankan ulang pada kode terbaru (diperbarui pemilik pada 22 November 2026) pada 27 November 2026: **124 test, 116 lulus, 8 gagal**; *statement coverage* 46,91%, *branch* 75,12%, *function* 54,9% pada 9 berkas yang diinstrumentasi. Suite ada di `03-whitebox-automation/whitebox-suite/`.

### 2.1 Temuan terbuka (8)

| ID | Lokasi / Berkas | Deskripsi Temuan | Bukti Pengujian (`Vitest`) | Severity | Saran Perbaikan |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **`W-01`** | `src/app/api/orders/[invoice]/route.ts`, `src/app/api/messages/route.ts` | *Endpoint* cek pesanan publik tanpa autentikasi mengembalikan data pesanan termasuk **email pembeli**; nomor invoice berpola waktu sehingga mudah ditebak. Pencarian kode layanan kustom (`KST-####`, hanya 9.000 kemungkinan) juga mengembalikan email dan data klien. | `checkout-promo-orders`: `DEF-09`; `webhook-messages`: `DEF-15` | **Kritis** | Kembalikan data minimal; pakai token acak panjang pada tautan status dan kode kustom. |
| **`W-02`** | `src/app/api/checkout/route.ts` | Kolom `order_items` di kode (`price_at_purchase`) tidak cocok dengan skema (`unit_price NOT NULL`) dan galat *insert* tidak diperiksa, termasuk pada jalur pesanan gratis yang baru. | `checkout-promo-orders`: `DEF-03` | **Tinggi** | Samakan nama kolom dengan `schema.sql`; periksa *error* insert; verifikasi ke database nyata. |
| **`W-03`** | `src/app/api/webhooks/doku/route.ts` | *Webhook* tidak membandingkan nominal pembayaran dengan `final_amount`. Pemeriksaan status ke DOKU saat tanda tangan tidak valid mengurangi risiko pemalsuan tetapi tidak menggantikan pemeriksaan nominal. | `webhook-messages`: `DEF-11` | **Tinggi** | Tolak *webhook* bila nominal berbeda. |
| **`W-05`** | `src/app/api/webhooks/doku/route.ts` | Mode simulasi menerima header `SIMULATION_BYPASS` tanpa verifikasi. Berbahaya bila variabel mode simulasi aktif di produksi (pada mode produksi, *bypass* ditolak). | `webhook-messages`: `WB-93`, `WB-94` (lulus; perilaku disengaja) | **Kritis** *(bila env salah)* | Pastikan nonaktif di produksi; tolak *bypass* saat `production`. |
| **`W-07`** | `src/app/api/checkout/route.ts` | Jumlah barang boleh pecahan dan tanpa batas atas; skema memakai `INTEGER` (jumlah 1,0001 menghasilkan total bukan bilangan bulat). | `checkout-promo-orders`: `DEF-01`, `DEF-02` | **Sedang** | Validasi bilangan bulat dengan batas atas. |
| **`W-10`** | `src/app/api/checkout/route.ts` | Kode promo yang dipakai tidak disimpan ke kolom `promo_code_used`. | `checkout-promo-orders`: `DEF-04` | **Rendah** | Simpan `promo_code_used` saat *insert*. |
| **`W-12`** | `src/app/api/checkout/route.ts` | Email pembeli tidak dibatasi panjangnya (terlihat juga pada `CRT-07`). | Black-box `CRT-07` (`INC-05`) | **Rendah** | Batasi panjang email maksimal 254 karakter. |
| **`W-13`** | `src/app/api/webhooks/doku/route.ts` | *Webhook* menerima `Request-Timestamp` lama (tahun 2020) dengan tanda tangan valid; tidak ada batas usia permintaan sehingga rentan *replay*. | `webhook-messages`: `DEF-12` | **Sedang** | Tolak permintaan dengan *timestamp* di luar jendela waktu (mis. 5 menit). |

Severity `W-01` (Tinggi menjadi Kritis) dan `W-03` (Sedang menjadi Tinggi) disesuaikan atas masukan praktisi QA pada wawancara 25 November 2026 (tindak lanjut 27 November 2026).

### 2.2 Temuan kode lama yang tidak lagi terbukti pada kode terbaru (5)

| ID | Temuan pada kode lama | Kondisi pada kode terbaru |
| :--- | :--- | :--- |
| `W-04` | Pembaruan status pembayaran tidak atomik | Pembaruan kini bersyarat pada status `PENDING` |
| `W-06` | Perhitungan diskon pratinjau dan *checkout* berbeda | Memakai satu fungsi bersama (`calculatePromoDiscount`) |
| `W-08` | Pesan galat internal diteruskan ke pembeli (HTTP 500) | Pesan galat gateway tidak lagi diteruskan |
| `W-09` | Respons DOKU tanpa `qr_string` diganti QR buatan | Kini menghasilkan galat |
| `W-11` | Subtotal bukan angka menghasilkan `NaN` | Tidak lagi menghasilkan `NaN` |

---

## 3. Daftar Temuan Analisis Statis Kode (`S-01` s.d. `S-03`)

Dijalankan ulang pada salinan kode terbaru (Next.js `16.4.4`, TypeScript `5`, ESLint `9`) pada 27 November 2026. Pemeriksaan tipe `tsc --noEmit` lulus dengan `0` galat. Keluaran mentah ada di `03-whitebox-automation/whitebox-suite/hasil/`.

| ID | Alat Pemeriksaan | Hasil Temuan | Rincian Teknis | Severity | Saran Perbaikan |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **`S-01`** | `ESLint` (`eslint-config-next`) | **10 Error** dan **20 Peringatan** pada 32 berkas | 9 error `react-hooks/set-state-in-effect` (`setState` langsung di dalam `useEffect`) pada `admin/page.tsx:142`, `AdminDashboardView.tsx:139` dan `:195`, `AdminPromosSettingsTab.tsx:71`, `ProductDetailSheet.tsx:42`, `ServicesTabView.tsx:221`, `ShopTabView.tsx:56`, `StorefrontClient.tsx:122` dan `:148`; 1 error `react-hooks/purity` pada `AdminDashboardView.tsx:395`. 20 peringatan: 13 `no-img-element` dan 7 `no-unused-vars`. | **Rendah–Sedang** | Pindahkan *state* turunan ke render atau `useMemo`; ganti `<img>` dengan `next/image`. |
| **`S-02`** | `npm audit --omit=dev` | **1 Kerentanan Moderat** | `next` `16.4.4` memiliki empat *advisory* (kebocoran *cookie* HttpOnly pada rute Edge, injeksi respons antarklien pada *self-hosted*, kebocoran dan peracunan *cache* pada `use cache`, peracunan *cache* pada Cache Components). Fitur itu tidak dipakai (`cacheComponents` dimatikan di `next.config.ts`), sehingga dampak kemungkinan kecil. | **Rendah** | Tingkatkan `next` ke `16.4.6`. |
| **`S-03`** | `ESLint` (`complexity`, ambang 10) | **36 fungsi** melebihi ambang | Tertinggi: `api/webhooks/doku/route.ts` (59), `ServicesTabView.tsx` (46), `api/messages/route.ts` (44), `AdminPromosSettingsTab.tsx` (39), `lib/doku.ts` (38), `api/checkout/route.ts` (36), `checkout/page.tsx` (33), `AdminCatalogTab.tsx` (30). | **Sedang** | Pecah fungsi besar menjadi fungsi kecil yang bisa diuji. |

## 4. Severity, Prioritas, dan Siklus Hidup Bug

**Skala severity** mengikuti pembagian modul manajemen bug: Kritis (Critical: sistem atau data terancam), Tinggi (Major: fitur utama salah), Sedang (Moderate: fitur tertentu terganggu), Rendah (Minor dan Trivial: kecil atau kosmetik). **Prioritas** adalah urutan perbaikan yang kami usulkan dengan mempertimbangkan dampak ke pembeli dan mudahnya perbaikan; keputusan akhir ada pada pemilik.

**Siklus hidup yang dipakai:** New (dilaporkan) -> Assigned -> Fixed -> Test (diuji ulang oleh tim) -> Verified -> Closed; cabang Reopen, Rejected, Deferred, dan Not Reproducible. Dua puluh satu temuan berstatus **New**; `INC-02` sudah diperbaiki pemilik dan **Verified** setelah diuji ulang tim pada 4 Des 2026. Temuan lain di-*retest* setelah pemilik memperbaikinya.

| ID | Severity | Prioritas | Status | Dugaan penyebab utama |
| :--- | :---: | :---: | :---: | :--- |
| `W-01`, `INC-11` | Kritis | Segera | New | Endpoint publik tanpa autentikasi, pengenal mudah ditebak; dikonfirmasi *live* lewat `SEC-04` (kode uji `KST-2437`) mengembalikan nama dan email pembeli |
| `W-02` | Tinggi | Segera | New | Nama kolom kode tidak sama dengan skema, galat insert diabaikan |
| `W-03` | Tinggi | Tinggi | New | Webhook tidak membandingkan nominal pembayaran |
| `W-05` | Kritis (bersyarat) | Tinggi | New | Mode simulasi dapat aktif di produksi bila env salah |
| `W-13` | Sedang | Sedang | New | Tidak ada batas usia `Request-Timestamp` |
| `W-07` | Sedang | Sedang | New | Validasi jumlah barang hanya angka positif |
| `INC-02` | Sedang | Tinggi | **Verified** (4 Des 2026) | Variabel URL situs belum diatur untuk produksi (sudah diperbaiki pemilik) |
| `INC-04` | Sedang | Tinggi | New | Halaman kebijakan belum dibuat |
| `INC-01`, `INC-03`, `INC-09`, `INC-10`, `S-03` | Sedang | Sedang | New | Perilaku tutup detail, warna teks, gambar tidak dikompres, fungsi terlalu besar |
| `S-01` | Rendah–Sedang | Sedang | New | `setState` di dalam `useEffect` |
| `INC-05`, `INC-06`, `INC-07`, `INC-08`, `W-10`, `W-12`, `S-02` | Rendah | Rendah | New | Validasi panjang, 404 bawaan, ukuran tombol, metadata, promo tidak disimpan, versi Next |
