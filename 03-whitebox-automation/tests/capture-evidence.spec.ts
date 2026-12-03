import { test, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Pengambil bukti otomatis (Pertemuan 10, 12). Menjalankan langkah test case yang belum punya screenshot
 * pada situs live, BACA-SAJA (tidak membayar, tidak membuat pesanan, tidak mengisi data pribadi).
 *
 * Cara pakai:  cd 03-whitebox-automation && npx playwright test tests/capture-evidence.spec.ts
 * Hasil:       05-bukti-pengujian/evidence/<ID>_<keterangan>.png dan evidence/capture-log.json
 *
 * PENTING:
 *  - Selector berbasis teks perkiraan. Buka capture-log.json: entri berstatus "perlu-cek" berarti langkah
 *    tidak berhasil dan screenshot-nya masuk folder evidence/_perlu-cek/. Ulangi manual untuk ID tersebut.
 *  - Buka setiap gambar dan pastikan isinya sesuai ID sebelum dipakai sebagai bukti.
 *  - Hasil yang tercatat di log adalah hasil pengamatan skrip pada waktu dijalankan; bila berbeda dari kolom
 *    Hasil Aktual di Excel, perbarui status test case.
 */
const BASE = process.env.BASE_URL ?? 'https://rizzflow-theta.vercel.app';
const OUT = path.resolve(__dirname, '../../05-bukti-pengujian/evidence');
const CHECK = path.join(OUT, '_perlu-cek');
const LOG = path.join(OUT, 'capture-log.json');
fs.mkdirSync(CHECK, { recursive: true });
const log: Record<string, unknown> = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, 'utf8')) : {};
const rec = (id: string, d: Record<string, unknown>) => {
  log[id] = { waktu: new Date().toISOString(), ...d };
  fs.writeFileSync(LOG, JSON.stringify(log, null, 2));
};
const teks = (name: string, s: string) => fs.writeFileSync(path.join(OUT, name), s, 'utf8');

async function jalankan(page: Page, id: string, ket: string, fn: () => Promise<Record<string, unknown> | void>) {
  try {
    const hasil = (await fn()) ?? {};
    await page.screenshot({ path: path.join(OUT, `${id}_${ket}.png`), fullPage: false });
    rec(id, { status: 'ok', ...hasil });
  } catch (e) {
    await page.screenshot({ path: path.join(CHECK, `${id}_${ket}.png`) }).catch(() => {});
    rec(id, { status: 'perlu-cek', galat: String(e).slice(0, 200) });
  }
}
const buka = async (p: Page, u = '/') => { await p.goto(BASE + u, { waitUntil: 'networkidle' }); };
// Hanya elemen yang terlihat (navigasi desktop disembunyikan pada lebar HP dan sebaliknya)
const klik = async (p: Page, re: RegExp) => { await p.getByText(re).filter({ visible: true }).first().click(); await p.waitForTimeout(500); };
const cari = async (p: Page, q: string) => {
  const box = p.locator('input[type="search"], input[placeholder*="cari" i]').first();
  await box.fill(q); await box.press('Enter'); await p.waitForTimeout(600);
};

// Mode default: bila satu tes gagal, tes berikutnya tetap dijalankan (bukan dilewati)
test.describe.configure({ mode: 'default' });
test.use({ viewport: { width: 1366, height: 768 } });

test('CNT-01, CNT-02: metadata berbagi dan judul', async ({ page }) => {
  await buka(page);
  const m = await page.evaluate(() => {
    const g = (s: string) => document.querySelector(s)?.getAttribute('content') ?? null;
    return { title: document.title, ogUrl: g('meta[property="og:url"]'), ogImage: g('meta[property="og:image"]'),
      twImage: g('meta[name="twitter:image"]'), ogTitle: g('meta[property="og:title"]'), twTitle: g('meta[name="twitter:title"]') };
  });
  teks('CNT-01_meta.txt', JSON.stringify(m, null, 2));
  teks('CNT-02_title.txt', `title: ${m.title}\nog:title: ${m.ogTitle}\ntwitter:title: ${m.twTitle}\n`);
  rec('CNT-01', { status: 'ok', ...m, menunjukLocalhost: JSON.stringify(m).includes('localhost') });
  rec('CNT-02', { status: 'ok', konsisten: m.title === m.ogTitle && m.title === m.twTitle });
});

test('CNT-04: halaman syarat/privasi/garansi', async ({ page }) => {
  await buka(page);
  await jalankan(page, 'CNT-04', 'cek-kebijakan', async () => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(500);
    const links = await page.$$eval('a,button', (els) => els.map((e) => (e.textContent || '').trim()).filter(Boolean));
    const ada = links.filter((t) => /syarat|ketentuan|privasi|kebijakan/i.test(t));
    return { tautanKebijakanDitemukan: ada, jumlahTautan: links.length };
  });
});

test('REL-01: halaman 404', async ({ page }) => {
  const r = await page.goto(BASE + '/halaman-tidak-ada');
  await jalankan(page, 'REL-01', '404', async () => {
    const tautanBeranda = await page.$$eval('a', (a) => a.filter((x) => (x as HTMLAnchorElement).getAttribute('href') === '/').length);
    return { statusHttp: r?.status(), tautanKeBeranda: tautanBeranda };
  });
});

test('ACC-01, ACC-02: alt gambar dan heading', async ({ page }) => {
  await buka(page);
  await jalankan(page, 'ACC-01', 'alt-gambar', async () => {
    const imgs = await page.$$eval('img', (i) => i.map((x) => ({ alt: x.getAttribute('alt'), src: (x.getAttribute('src') || '').slice(0, 60) })));
    teks('ACC-01_alt.txt', JSON.stringify(imgs, null, 2));
    return { jumlahGambar: imgs.length, tanpaAlt: imgs.filter((x) => x.alt === null).length, altKosong: imgs.filter((x) => x.alt === '').length };
  });
  const hs = await page.$$eval('h1,h2,h3,h4', (h) => h.map((x) => `${x.tagName}: ${(x.textContent || '').trim().slice(0, 60)}`));
  teks('ACC-02_heading.txt', hs.join('\n'));
  rec('ACC-02', { status: 'ok', jumlahH1: hs.filter((x) => x.startsWith('H1')).length, urutan: hs });
});

test('CNT-05: format harga', async ({ page }) => {
  await buka(page); await klik(page, /Katalog/i);
  await jalankan(page, 'CNT-05', 'format-harga', async () => {
    const harga = (await page.locator('body').innerText()).match(/Rp\s?[\d.,]+/g) ?? [];
    return { harga: [...new Set(harga)], semuaTitikRibuan: harga.every((h) => /^Rp\s?\d{1,3}(\.\d{3})*$/.test(h)) };
  });
});

test('ACC-05: ukuran target sentuh tombol (+)', async ({ page }) => {
  await page.setViewportSize({ width: 406, height: 792 });
  await buka(page); await klik(page, /Katalog/i);
  await jalankan(page, 'ACC-05', 'target-sentuh', async () => {
    const tombol = await page.getByRole('button', { name: /tambah ke keranjang|\+/i }).evaluateAll((els) =>
      els.map((e) => { const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), aria: e.getAttribute('aria-label') }; }));
    return { tombolPlus: tombol };
  });
});

test('PRD-04: tutup detail produk dari Katalog', async ({ page }) => {
  await buka(page); await klik(page, /Katalog/i);
  await jalankan(page, 'PRD-04', 'tutup-detail', async () => {
    await page.locator('[class*="card" i], article').first().click(); await page.waitForTimeout(800);
    await page.getByRole('button', { name: /tutup|close|x|×/i }).first().click(); await page.waitForTimeout(800);
    const teksHalaman = await page.locator('body').innerText();
    return { kembaliKeKatalog: /Katalog/i.test(teksHalaman) && !/Solusi Produk Digital/i.test(teksHalaman.slice(0, 400)), url: page.url() };
  });
});

for (const [id, tab] of [['NAV-01', /Layanan/i], ['NAV-04', /Jelajahi Katalog/i]] as const) {
  test(`${id}: navigasi tab`, async ({ page }) => {
    await buka(page);
    await jalankan(page, id, 'hasil', async () => { await klik(page, tab); return { url: page.url() }; });
  });
}

for (const [id, q] of [['SRC-01', 'excel'], ['SRC-02', 'zzzqxv'], ['SRC-03', ''], ['SRC-05', 'EBOOK'], ['SRC-06', "' \" < > & %"], ['SRC-07', 'rumus']] as const) {
  test(`${id}: pencarian "${q}"`, async ({ page }) => {
    await buka(page);
    await jalankan(page, id, 'hasil-cari', async () => {
      await cari(page, q);
      return { cuplikan: (await page.locator('body').innerText()).slice(0, 300) };
    });
  });
}

test('CRT-05: keranjang bertahan setelah muat ulang', async ({ page }) => {
  await buka(page); await klik(page, /Katalog/i);
  await jalankan(page, 'CRT-05', 'setelah-refresh', async () => {
    await page.getByRole('button', { name: /tambah ke keranjang|\+/i }).first().click(); await page.waitForTimeout(500);
    await page.reload({ waitUntil: 'networkidle' });
    return { adaPenandaKeranjang: /Keranjang/i.test(await page.locator('body').innerText()) };
  });
});

test('CMP-04: lebar layar tanpa scroll horizontal', async ({ page }) => {
  const hasil: Record<string, boolean> = {};
  for (const w of [375, 768, 1366, 1920]) {
    await page.setViewportSize({ width: w, height: 800 }); await buka(page);
    hasil[String(w)] = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    await page.screenshot({ path: path.join(OUT, `CMP-04_${w}px.png`) });
  }
  rec('CMP-04', { status: 'ok', scrollHorizontalPerLebar: hasil });
});

test('REL-02: koneksi terputus', async ({ page, context }) => {
  await buka(page);
  await jalankan(page, 'REL-02', 'offline', async () => {
    await context.setOffline(true);
    await cari(page, 'rumus').catch(() => {});
    const adaGalat = await page.locator('body').innerText();
    await context.setOffline(false); await page.waitForTimeout(800);
    return { halamanMasihTampil: adaGalat.length > 0 };
  });
});

test('STT-01: transisi modal detail (tutup lewat X, Esc, area luar, Back)', async ({ page }) => {
  await buka(page); await klik(page, /Katalog/i);
  const hasil: Record<string, string> = {};
  for (const cara of ['Esc', 'Back']) {
    await page.locator('[class*="card" i], article').first().click().catch(() => {}); await page.waitForTimeout(600);
    if (cara === 'Esc') await page.keyboard.press('Escape'); else await page.goBack();
    await page.waitForTimeout(600);
    hasil[cara] = /Katalog/i.test(await page.locator('body').innerText()) ? 'kembali ke Katalog' : 'tidak di Katalog';
    await page.screenshot({ path: path.join(OUT, `STT-01_${cara}.png`) });
  }
  rec('STT-01', { status: 'ok-sebagian (X dan area luar: uji manual)', hasil });
});

test('STT-02: transisi panel keranjang (tanpa menekan Bayar)', async ({ page }) => {
  await buka(page); await klik(page, /Katalog/i);
  await jalankan(page, 'STT-02', 'keranjang-state', async () => {
    await page.getByRole('button', { name: /tambah ke keranjang|\+/i }).first().click();
    await klik(page, /Keranjang/i); await page.waitForTimeout(600);
    const berisi = await page.locator('body').innerText();
    return { keranjangBerisi: /Total Pembayaran|Lanjut/i.test(berisi) };
  });
});
