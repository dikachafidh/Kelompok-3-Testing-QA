# Rekap Hasil Kerja dan Kekurangan per Anggota

Dasar: kiriman berkas Azaria Bunga, Bagus Saputro, dan Dhemes Ichsan Ramadhani (3 Desember 2026), dibandingkan dengan isi repositori (commit `ef7beaf`). Berkas yang ikut digabung sudah masuk ke repositori ini; yang ditolak disebut beserta alasannya.

## Ringkasan

| Anggota | Dikirim | Digabung ke repo | Status |
| :--- | :--- | :--- | :--- |
| Azaria Bunga | 10 screenshot, rekap SUS (xlsx), hasil kuesioner (pdf) | Semua | Selesai, ada 2 catatan kualitas |
| Bagus Saputro | 15 screenshot, berkas wawancara `.docx` | Screenshot sudah ada di repo (identik); `.docx` tidak dipakai | Selesai untuk bagiannya; berkas Word lama tidak boleh menimpa |
| Dhemes Ichsan Ramadhani | Excel `_Updated`, 16 screenshot, 5 rujukan, skrip, catatan STT-01 | Sebagian (bukti yang terverifikasi) | Perlu perbaikan, lihat rincian |

## 1. Azaria Bunga

**Diterima:** `NAV-02` (3 gambar HP), `NAV-03`, `NAV-06`, `NAV-07` (draf email laporan), `CMP-01`, `CMP-05` (zoom 200% dan HP landscape), `CNT-03`; rekap SUS 11 responden dan PDF hasil kuesioner (ke `05-bukti-pengujian/usb/`). Semua gambar bertanggal 3 Desember 2026 dan sudah dirujuk di Excel.

**Kekurangan:**
1. Responden `R02`, `R03`, `R11` menjawab semua butir SUS dengan nilai 5, termasuk butir negatif (misalnya "terlalu rumit"). Skor ketiganya 50. Rata-rata 80,0 tetap benar secara hitungan, tetapi tanpa ketiganya rata-rata 91,3. Ini sudah dicatat sebagai batasan di README; sebaiknya Bunga memastikan jawaban itu memang disengaja atau minta responden mengisi ulang.
2. Gambar `NAV-02` hanya tampilan HP; kolom lingkungan di Excel sudah disesuaikan.
3. Gambar `CNT-03` menampilkan detail produk, tetapi belum ada keterangan bagian teks mana yang diperiksa salah ketik. Tambahkan satu kalimat pada kolom *Hasil Aktual* bila ada temuan.
4. Berkas bernama dengan spasi dan tanda kurung di folder asal; sudah diganti nama saat digabung.

## 2. Bagus Saputro

**Diterima:** `STT-01` (8 gambar), `PRD-03` (5 gambar), `PRD-04`, `NAV-09`. Semua identik dengan yang sudah ada di repo.

**Kekurangan:**
1. `Wawancara_Validasi_QA_RizzFlow-v2_Terisi.docx` kiriman Bagus **lebih lama** daripada versi di repo: menulis "75 test case" (seharusnya 81) dan nama "Maulida Riski" (seharusnya Rizki). Versi repo dipertahankan. Jangan menimpa dengan berkas ini.
2. Tanggal wawancara di berkas Word adalah 27 November 2026, sedangkan README lama menulis 25 November. Sudah diselaraskan ke 27 November.
3. Catatan STT-01 ditulis di berkas Dhemes, bukan oleh Bagus sendiri; nama penguji pada sheet STT sebaiknya mencantumkan Bagus bila ia memang yang menguji (saat ini tertulis "Tim penguji Kelompok 3").

## 3. Dhemes Ichsan Ramadhani

**Diterima dan digabung:** `STT-02` (3 gambar, Pass), `CRT-05`, `CRT-09` (refresh dan back), `ACC-05` (DevTools), `API-live_curl-promo-orders.png` (bukti `PRM-01`–`03` dan uji API live), 5 tangkapan layar rujukan (ke `05-bukti-pengujian/referensi/`), 4 gambar log terminal (ke `automation-whitebox/` sebagai catatan percobaan, bukan bukti Pass).

**Ditolak atau dikoreksi, beserta alasannya:**
1. `Lampiran_2_..._Updated.xlsx` dibuat dari versi Excel yang lebih lama: kehilangan sebagian isi (Prasyarat/Mutu/Teknik pada skenario, langkah `NAV-05`, `NAV-08`) dan mengganti hasil yang sudah dikoreksi. Tidak dipakai sebagai berkas utama; hanya bagian yang terverifikasi yang dipindahkan ke Excel repo.
2. `CNT-01` diubah menjadi **Pass** tanpa bukti. Ditolak: status tetap **Fail** (`INC-02`). Log terminal hanya menunjukkan skrip berjalan tanpa galat, bukan bahwa `og:url` sudah benar. Bila pemilik memang sudah memperbaikinya, kirim screenshot *View Source* yang menunjukkan nilai barunya.
3. `STT-01` di Excel Dhemes ditulis **Pass**, bertentangan dengan catatannya sendiri (Fail). Dipertahankan **Fail**.
4. `CMP-04` merujuk `CMP-04_375/768/1366/1920.png` yang tidak ada dalam kiriman. Ditolak.
5. `PRM-01`–`03` merujuk `PRM-01_valid.png`, `PRM-02_invalid.png`, `PRM-03_batas-maksimal.png` yang tidak ada. `PRM.png` yang dikirim ternyata log percobaan **gagal** (timeout). Bukti yang sah adalah `API.png`; status diubah ke **Pass** berdasarkan hasil API saja. Hasil di layar checkout (Rp29.000 menjadi diskon Rp5.800, kode berspasi dan huruf kecil, input kosong) ditulis sebagai "catatan Dhemes, belum ada screenshot".
6. `CRT-09_back.png` menunjukkan beranda dengan keranjang 1 item, bukan form checkout seperti tertulis di Excel Dhemes. Deskripsi dikoreksi.
7. `ACC-05.png` memperlihatkan ukuran ikon SVG 16×16, bukan tombol. Yang membuktikan ukuran adalah kelas `w-9 h-9 sm:w-10 sm:h-10` (36 px HP, 40 px layar lebar). Tetap Fail, keterangan ditambahkan.
8. `capture-log.json` dan screenshot hasil `capture-evidence.spec.ts` tidak ikut dikirim, padahal Excel menyebut "terverifikasi pada capture-log.json". Karena itu `NAV-01`, `NAV-04`, `SRC-01`–`SRC-07`, `CNT-01`, `CNT-02`, `CNT-04`, `CNT-05`, `REL-01`, `ACC-01`, `ACC-02` tetap tanpa screenshot.
9. Skrip memakai `test.skip` untuk `ACC-05`, `CRT-05`, `STT-02` sebagai jalan pintas. Penyebab sebenarnya: tombol tambah keranjang di situs live kini bernama *Tambah ke Keranjang*, bukan `+`. Locator sudah diperbaiki di repo (`/tambah ke keranjang|\+/i`) dan `test.skip` tidak dipakai; **belum dijalankan ulang**, tolong jalankan di komputer Dhemes.
10. Mengisi kolom Tester dengan "Tim QA" untuk banyak baris tanpa dasar; tidak dipakai.

**Yang masih harus dikerjakan Dhemes:**
- Jalankan ulang `npx playwright test tests/capture-evidence.spec.ts` dengan locator baru, kirim folder `evidence/` hasilnya beserta `capture-log.json`.
- Screenshot layar checkout untuk `PRM-01`–`03` (ketik `PROMO11` pada kolom promo, jangan menekan bayar).
- Bila `CNT-01` memang sudah diperbaiki pemilik, kirim bukti *View Source*.

## Yang masih belum punya screenshot (18 test case terlaksana)

`NAV-01`, `NAV-04`, `SRC-01`–`SRC-07`, `CMP-04`, `REL-01`*, `REL-02`, `CNT-01`*, `CNT-02`*, `CNT-04`*, `CNT-05`, `ACC-01`, `ACC-02`. Tanda * = status Fail, wajib punya bukti. Langkah ambilnya ada di `05-bukti-pengujian/PANDUAN_AMBIL_SCREENSHOT.md`.

## Temuan lintas anggota

- **Situs live berubah:** katalog kini 4 produk (ada *Undangan Pernikahan Digital Eksklusif*, Rp155.000), sebelumnya 3 pada 23 November. Hasil lama yang menyebut "3 produk" tidak diulang; dicatat sebagai keterbatasan.
- **Angka terbaru:** black-box 81 test case = 70 Pass, 9 Fail, 2 Blocked (`CRT-10`, `SEC-04`); pass rate 88,6% dari 79 yang dieksekusi.
