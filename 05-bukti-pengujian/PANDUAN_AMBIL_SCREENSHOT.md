# Panduan Melengkapi Screenshot Bukti

Ada **18 test case** yang sudah dijalankan tetapi belum punya screenshot. Kerjakan dari yang teratas (empat pertama adalah test case Fail yang menjadi dasar insiden).

**Cara cepat:** jalankan `npx playwright test tests/capture-evidence.spec.ts` dari folder `03-whitebox-automation/`. Skrip mengambil sebagian besar bukti di bawah secara otomatis (lihat `evidence/capture-log.json`). ID yang berstatus `perlu-cek`, serta yang tidak dicakup skrip (`CRT-09`, `NAV-02`, `NAV-03`, `NAV-06`, `NAV-07`, `NAV-09`, `CAT-05`, `PRD-03`, `CMP-01`, `CMP-05`, `CNT-03`), tetap diambil manual dengan tabel di bawah.

**Aturan umum**
1. Lakukan di **situs live** `https://rizzflow-theta.vercel.app/` (Chrome, jendela penuh), kecuali kolom langkah menyebut lain.
2. Pastikan bilah alamat, tanggal/jam taskbar, dan hasil yang dibuktikan terlihat dalam satu gambar.
3. Simpan di `05-bukti-pengujian/evidence/` dengan nama `<ID>_<keterangan-singkat>.png` (huruf besar pada ID, tanpa spasi), misalnya `REL-01_404-bawaan.png`.
4. Jangan membayar, jangan membuat pesanan, dan jangan memasukkan data pribadi pihak lain.
5. Setelah semua berkas masuk, ubah kolom *Status & Bukti* pada Excel (atau minta Claude memperbaruinya otomatis dari isi folder), lalu perbarui angka di README bagian 10.
6. Jika hasil di situs live **berbeda** dari kolom *Hasil Aktual* (yang berasal dari uji lokal), catat hasil live yang benar dan beri tahu agar status test case diperbarui.

| No | ID | Skenario | Langkah (keyword) | Hasil yang diharapkan | Tips tangkapan |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | `CNT-01` | Metadata berbagi (og:url, og:image, twitter:image) menunjuk domain produksi | 1. Buka View Source beranda; 2. Cari tag og:url, og:image, twitter:image; 3. Coba bagikan link ke WhatsApp dan lihat pratinjau | Alamat memakai domain produksi (bukan localhost); pratinjau menampilkan judul dan logo. | Buka situs live, klik kanan > View page source (Ctrl+U), cari `og:url`; screenshot barisnya (berisi `localhost:3000`). |
| 2 | `CNT-02` | Judul tab (title) dan og:title konsisten | 1. Bandingkan <title> dengan og:title dan twitter:title | Judul konsisten atau perbedaan disengaja. | Pada View page source, screenshot `<title>` dan `og:title` berdampingan. |
| 3 | `CNT-04` | Klaim 'Garansi 100%' dan 'Layanan Resmi' didukung informasi kebijakan | 1. Cari penjelasan garansi, syarat, privasi, dan kontak; 2. Catat apa yang ada | Tersedia penjelasan garansi, syarat dan ketentuan, serta kontak selain email laporan. | Scroll ke footer; screenshot footer yang tidak punya tautan Syarat & Ketentuan atau Kebijakan Privasi. |
| 4 | `REL-01` | Halaman yang tidak ada (404) | openPage("/halaman-tidak-ada"); verifyObject("halamanGalat", "ramah"); selectObject("tautan", "beranda"); verifyUrl("beranda") | Halaman galat yang ramah dengan jalan kembali ke beranda. | Buka `https://rizzflow-theta.vercel.app/halaman-tidak-ada`; screenshot halaman 404. |
| 5 | `NAV-01` | Tab Home, Katalog, Layanan membuka bagian yang benar | openPage("beranda"); selectObject("tab", "Home"); verifyObject("bagianBeranda", "tampil"); selectObject("tab", "Katalog"); verifyObject("bagianKatalog", "tampil"); selectObject("tab", "Layanan"); veri | Tiap tab menampilkan bagian sesuai namanya tanpa error; tab aktif ditandai. | Screenshot hasil akhir langkah. |
| 6 | `NAV-04` | Tombol 'Jelajahi Katalog' menuju katalog | openPage("beranda"); selectObject("tombol", "Jelajahi Katalog"); verifyObject("bagianKatalog", "tampil") | Katalog/daftar produk tampil. | Screenshot hasil akhir langkah. |
| 7 | `SRC-01` | Pencarian dengan kata kunci yang ada | openPage("beranda"); SearchProduct("excel"); verifyObject("hasil", "Template Excel UMKM") | Produk 'Template Excel UMKM' muncul pada hasil. | Screenshot hasil akhir langkah. |
| 8 | `SRC-02` | Pencarian dengan kata kunci yang tidak ada | openPage("beranda"); SearchProduct("zzzqxv"); verifyObject("pesan", "tidak ditemukan") | Pesan 'tidak ditemukan' yang jelas; tidak ada error atau halaman kosong. | Screenshot hasil akhir langkah. |
| 9 | `SRC-03` | Pencarian dengan kolom kosong | openPage("beranda"); SearchProduct(""); verifyObject("halaman", "tanpa error") | Tidak error; menampilkan semua produk atau tetap di halaman. | Screenshot hasil akhir langkah. |
| 10 | `SRC-04` | Pencarian 1 karakter dan 100 karakter | SearchProduct("a"); verifyObject("halaman", "tanpa error"); SearchProduct(teks100Karakter); verifyObject("halaman", "tanpa error") | Respons wajar tanpa error dan tampilan tidak rusak. | Screenshot hasil akhir langkah. |
| 11 | `SRC-05` | Pencarian tidak sensitif huruf besar/kecil | SearchProduct("EBOOK"); SearchProduct("ebook"); verifyObject("hasil", "sama") | Hasil sama. | Screenshot hasil akhir langkah. |
| 12 | `SRC-06` | Pencarian dengan karakter spesial dan spasi ganda | SearchProduct("  rumus  "); verifyObject("halaman", "tanpa error"); SearchProduct("' \" < > & %"); verifyObject("teks", "tampil sebagai teks biasa") | Input ditangani aman, ditampilkan sebagai teks biasa, tidak ada error. | Screenshot hasil akhir langkah. |
| 13 | `SRC-07` | Pencarian dengan sebagian kata | SearchProduct("rumus"); verifyObject("hasil", "Kumpulan Rumus Matematika SMA") | Produk 'Kumpulan Rumus Matematika SMA' muncul. | Screenshot hasil akhir langkah. |
| 14 | `CMP-04` | Berbagai lebar layar | 1. Uji 375, 768, 1366, 1920 px; 2. Periksa scroll horizontal | Tidak ada scroll horizontal; tata letak menyesuaikan. | Screenshot hasil akhir langkah. |
| 15 | `REL-02` | Koneksi terputus saat berinteraksi | setNetwork("offline"); SearchProduct("rumus"); AddToCart("produk A"); setNetwork("online"); verifyObject("aplikasi", "pulih tanpa crash") | Pesan galat wajar; tidak crash; pulih setelah koneksi kembali. | Screenshot hasil akhir langkah. |
| 16 | `CNT-05` | Format harga seragam di seluruh halaman | 1. Catat format harga di tiap halaman | Format seragam (mis. Rp5.000 dengan titik ribuan). | Screenshot hasil akhir langkah. |
| 17 | `ACC-01` | Teks alternatif (alt) pada logo dan gambar produk | 1. Periksa atribut alt pada semua gambar | Gambar bermakna punya alt yang deskriptif. | Screenshot hasil akhir langkah. |
| 18 | `ACC-02` | Struktur heading | 1. Periksa urutan heading dan jumlah H1 | Satu H1 bermakna dan urutan heading logis. | Screenshot hasil akhir langkah. |
