/**
 * Pengujian berbasis keyword (ISO/IEC/IEEE 29119-5:2024), baca-saja pada situs live.
 * Setiap baris tabel = satu test case pada Excel; langkahnya adalah daftar keyword.
 * Jalankan: npx playwright test tests/keyword-driven.spec.ts
 */
import { test, Page } from '@playwright/test';
import * as K from '../keywords/keywords';

type Langkah = (p: Page) => Promise<void>;
const kasus: { id: string; nama: string; langkah: Langkah[] }[] = [
  { id: 'NAV-01', nama: 'Navigasi Home, Katalog, Layanan',
    langkah: [
      (p) => K.openPage(p, '/'),
      (p) => K.verifyTitle(p, /RizzFlow/i),
      (p) => K.selectObject(p, 'teks', /Katalog/),
      (p) => K.verifyObject(p, /Katalog Produk Digital/i),
      (p) => K.selectObject(p, 'teks', /Layanan/),
      (p) => K.selectObject(p, 'teks', /Home/),
    ] },
  { id: 'SRC-01', nama: 'Cari kata kunci yang ada',
    langkah: [
      (p) => K.openPage(p, '/'),
      (p) => K.SearchProduct(p, 'Excel'),
      (p) => K.verifyObject(p, /Template Excel/i),
    ] },
  { id: 'SRC-05', nama: 'Cari kata kunci yang tidak ada',
    langkah: [
      (p) => K.openPage(p, '/'),
      (p) => K.SearchProduct(p, 'zzzzqqqq'),
      (p) => K.verifyObject(p, /0 Produk|tidak ditemukan|tidak ada/i),
    ] },
  { id: 'CNT-01', nama: 'Metadata berbagi memakai domain produksi (uji ulang INC-02)',
    langkah: [
      (p) => K.openPage(p, '/'),
      (p) => K.verifyMeta(p, 'og:url', /^https:\/\/rizzflow-theta\.vercel\.app/),
      (p) => K.verifyMeta(p, 'og:image', /^https:\/\/rizzflow-theta\.vercel\.app/),
      (p) => K.verifyMeta(p, 'twitter:image', /^https:\/\/rizzflow-theta\.vercel\.app/),
    ] },
  { id: 'CMP-04', nama: 'Tampilan pada lebar 375 px tetap memuat judul',
    langkah: [
      (p) => K.setViewport(p, 375, 800),
      (p) => K.openPage(p, '/'),
      (p) => K.verifyTitle(p, /RizzFlow/i),
    ] },
];

for (const k of kasus) {
  test(`${k.id}: ${k.nama}`, async ({ page }) => {
    for (const langkah of k.langkah) await langkah(page);
  });
}
