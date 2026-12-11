# Test Closure Report — Pengujian Website RizzFlow

| | |
| :--- | :--- |
| **Objek Uji** | RizzFlow — `https://rizzflow-theta.vercel.app/` |
| **Versi / Tanggal** | 1.0 / 28 November 2026 (selaras dengan README versi 1.6) |
| **Tim** | Kelompok 3 — Teknik Informatika, Universitas Pamulang |
| **Rujukan** | `README.md` (laporan utama), `02-test-cases/Lampiran_2_Daftar_Test_Case_RizzFlow.xlsx`, `Laporan_Defect_RizzFlow.md` |

## 1. Ringkasan Eksekusi

| Kelompok | Total | Pass | Fail | Blocked | Not Run |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Black-box dan non-fungsional | 82 | 72 | 9 | 1 | 0 |
| White box (Vitest, kode terbaru, diperbarui pemilik 22 Nov 2026) | 124 | 116 | 8 | 0 | 0 |
| Otomasi E2E (Playwright) | 3 | 3 | 0 | 0 | 0 |

* **Pass rate black-box:** 88,9% dari 81 test case yang dieksekusi (72/81), atau 87,8% terhadap seluruh 82. `CNT-01` berubah dari Fail ke Pass pada uji ulang 4 Des 2026 setelah pemilik memperbaiki metadata (`INC-02`). `SEC-04` dieksekusi 10 Des 2026 dengan kode pesanan uji asli `KST-2437` (izin tertulis Faris Maulana, balasan email 9 Des 2026) — hasil **Fail**: respons endpoint memuat data pribadi pembeli (`customer_name`, `customer_email`) sehingga mengonfirmasi secara *live* temuan white-box `W-01` (dicatat sebagai `INC-11`).
* **Usability:** 11 responden, keberhasilan tugas 100%, skor SUS rata-rata 80,0.
* **Cakupan kode white box:** statement 46,91%, branch 75,12%, function 54,9% pada 9 berkas yang diinstrumentasi.
* **Blocked (1):** `CRT-10` (pembayaran sungguhan dilarang izin). `PRM-01` sampai `PRM-03` dieksekusi 3 Des 2026 setelah pemilik memberi kode `PROMO11` (29 Nov 2026).
* **PRF-06 (baru):** load test ringan dieksekusi 10 Des 2026 dengan izin tertulis tambahan pemilik (maks. 30 permintaan/menit, hanya halaman publik, tidak menyentuh checkout). Hasil: 30/30 permintaan berhasil (HTTP 200), latensi rata-rata 954 ms — **Pass**.
* **Rencana yang belum dieksekusi** (di luar hitungan): UAT sign-off formal pemilik, dan skrip `rizzflow-api-live.spec.ts` (uji API live dilakukan manual dengan `curl` pada 3 Des 2026). Pada sheet *Uji Tambahan (STT)*: `STT-01` Fail (memperkuat `INC-01`) dan `STT-02` Pass, keduanya dieksekusi 3 Des 2026.

## 2. Status Temuan (Defect)

| Severity | Jumlah | ID |
| :--- | :---: | :--- |
| Kritis | 3 (2 pasti, 1 bersyarat) | `W-01`, `INC-11`, `W-05` (bersyarat, bila env simulasi salah) |
| Tinggi | 2 | `W-02`, `W-03` |
| Sedang | 9 (8 terbuka) | `INC-01` s.d. `INC-04`, `INC-09`, `INC-10`, `W-07`, `W-13`, `S-03` (`INC-02` Verified) |
| Rendah–Sedang | 1 | `S-01` |
| Rendah | 7 | `INC-05` s.d. `INC-08`, `W-10`, `W-12`, `S-02` |
| **Total** | **22** | 21 berstatus **New**; `INC-02` **Verified** (4 Des 2026) |

| Prioritas (usulan tim) | Jumlah | ID |
| :--- | :---: | :--- |
| Segera | 2 | `W-01`, `W-02` |
| Tinggi | 4 terbuka | `W-03`, `W-05`, `INC-04`, `INC-11` (`INC-02` sudah Verified) |
| Sedang | 8 | `W-13`, `W-07`, `INC-01`, `INC-03`, `INC-09`, `INC-10`, `S-03`, `S-01` |
| Rendah | 7 | `INC-05` s.d. `INC-08`, `W-10`, `W-12`, `S-02` |

Lima temuan white box dari kode lama (`W-04`, `W-06`, `W-08`, `W-09`, `W-11`) tidak lagi terbukti pada kode terbaru dan tidak dihitung. `INC-02` sudah di-*retest* dan berstatus *Verified*; belum ada status *Closed* karena penutupan menunggu persetujuan pemilik. Temuan lain belum di-*retest* karena perbaikan berada di tangan pemilik.

## 3. Penilaian terhadap Kriteria Keluar

| Kriteria | Hasil |
| :--- | :--- |
| Test case dieksekusi atau Blocked beralasan | Terpenuhi: 81 dieksekusi, 1 Blocked beralasan, 0 Not Run (white box 124 dieksekusi) |
| Setiap Fail punya insiden, saran, dan bukti | Sebagian: insiden dan saran lengkap; screenshot `CNT-02` sudah ada (View Source 4 Des 2026); `CNT-01`, `CNT-04`, `REL-01`, `SRC-04` sudah punya screenshot |
| Temuan terdokumentasi (severity, prioritas, langkah reproduksi) | Terpenuhi (`Laporan_Defect_RizzFlow.md`, `defect-log.csv`) |
| Praktisi QA memvalidasi | Sebagian: wawancara 27 Nov 2026 tercatat; seluruh isi wawancara diketik langsung oleh praktisi QA (Maulida Rizki, dipanggil Riris); persetujuan pemilik diterima 29 Nov 2026 |
| Temuan kritis diperbaiki dan di-retest | Belum untuk temuan kritis (di luar kendali tim penguji); `INC-02` (Sedang) sudah Verified |

## 4. Keputusan Kesiapan (Rekomendasi Tim QA)

* Alur utama pembeli **layak dipakai secara fungsional** pada skala kecil.
* **Belum direkomendasikan** meningkatkan volume transaksi sebelum temuan prioritas Segera dan Tinggi (`W-01`/`INC-11`, `W-02`, `W-03`, `W-05`) diperbaiki dan di-retest. Temuan `W-01` kini terkonfirmasi lewat pengujian *live* (`SEC-04`/`INC-11`, 10 Des 2026), bukan lagi hanya analisis kode.
* Pemilik telah menerima hasil pengujian (email 29 November 2026); keputusan kesiapan di atas tetap rekomendasi tim penguji.

## 5. Keterbatasan

* Temuan white box berasal dari lingkungan simulasi lokal (kode terbaru yang diperbarui pemilik pada 22 November 2026). Kesamaan kode itu dengan versi yang berjalan di situs live tidak dapat dibuktikan dari lingkungan penguji.
* Hasil `NAV`, `SRC`, `CRT`, `REL`, `ACC`, `CNT-04`, dan `CNT-05` berasal dari instans lokal dan belum dikonfirmasi di situs live.
* Katalog situs live bertambah dari 3 menjadi 4 produk setelah 23 Nov 2026; hasil yang menyebut "3 produk" mengacu ke keadaan 23 Nov. Tiga responden SUS (`R02`, `R03`, `R11`) menjawab seragam 5 pada semua butir (skor 50); rata-rata 80,0 memuat ketiganya (91,3 tanpa ketiganya).
* Tidak diuji: modul admin, uji beban penuh/stress test, transaksi nyata, dan penetration test aktif (di luar izin). Pengecualian: load test ringan (`PRF-06`, maks. 30 permintaan/menit ke halaman publik) dieksekusi 10 Des 2026 dengan izin tertulis tambahan pemilik.

## 6. Pelajaran yang Dipetik

1. Catat lingkungan (live atau lokal), tanggal, dan penguji sejak awal eksekusi.
2. Minta kode promo uji dan izin API read-only sejak awal agar tidak ada test Blocked (keduanya baru diterima 29 Nov 2026, dieksekusi 3 Des 2026).
3. Samakan penamaan berkas bukti dengan daftar test case sebelum pengumpulan.
4. Pisahkan severity (dampak) dari prioritas (urutan perbaikan).
5. Hasil white box bergantung pada versi kode; jalankan ulang bila pemilik memperbarui kode.

## 7. Rekomendasi Tindak Lanjut dan Tren QA

* Perbaiki prioritas Segera dan Tinggi lebih dulu, lalu jalankan ulang regresi (Playwright dan Vitest) sebagai retest.
* (Rekomendasi, belum ada di repositori) Jalankan Vitest dan Playwright di CI, misalnya lewat `.github/workflows/qa.yml`, agar regresi terdeteksi otomatis (*shift-left*).
* Tambahkan pemeriksaan aksesibilitas (`axe-core`) dan *performance budget* Lighthouse ke pipeline.
* Buat GitHub Issues dari `defect-log.csv` (`create_issues.py`) untuk melacak siklus hidup bug.

## 8. Persetujuan Pemilik

Pemilik objek uji (Faris Maulana) menerima hasil pengujian lewat email pada 29 November 2026 pukul 22.13 (`01-rencana-pengujian/bukti-balasan-faris.jpeg`). Tidak ada lembar tanda tangan tambahan karena tidak disyaratkan oleh dosen pengampu.
