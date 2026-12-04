/**
 * Lapisan keyword otomasi RizzFlow (ISO/IEC/IEEE 29119-5:2024).
 * Nama keyword mengikuti sheet "Definisi Keyword (29119-5)" pada Excel:
 *   - Simple keyword (Antarmuka Uji): openPage, goBack, refreshPage, selectObject, enterValue,
 *     pressKey, setViewport, verifyObject, verifyUrl
 *   - Composite keyword (Domain Bisnis): SearchProduct, AddToCart, OpenCart
 * Skrip uji (keyword-driven.spec.ts) hanya memanggil keyword, bukan perintah Playwright langsung.
 */
import { expect, Page } from '@playwright/test';

export const BASE_URL = process.env.RIZZFLOW_URL || 'https://rizzflow-theta.vercel.app';

// ---------- Simple keyword (Antarmuka Uji) ----------
export async function openPage(page: Page, target: string) {
  const url = /^https?:\/\//.test(target) ? target : BASE_URL + (target.startsWith('/') ? target : '/' + target);
  // domcontentloaded + batas 60 dtk: situs di Vercel bisa lambat pada pemuatan pertama
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
}
export async function goBack(page: Page) { await page.goBack(); }
export async function refreshPage(page: Page) { await page.reload(); }

export async function selectObject(page: Page, jenis: 'tab' | 'tombol' | 'teks', nama: string | RegExp) {
  const re = typeof nama === 'string' ? new RegExp(nama, 'i') : nama;
  const target = jenis === 'tombol'
    ? page.getByRole('button', { name: re })
    : page.getByText(re).filter({ visible: true });
  await target.first().click();
  await page.waitForTimeout(400);
}
export async function enterValue(page: Page, objek: 'kolomCari', nilai: string) {
  const input = page.locator('input[placeholder*="Cari" i], input[type="search"]').filter({ visible: true }).first();
  await expect(input).toBeVisible();
  await input.fill(nilai);
}
export async function pressKey(page: Page, tombol: string) { await page.keyboard.press(tombol); }
export async function setViewport(page: Page, lebar: number, tinggi: number) {
  await page.setViewportSize({ width: lebar, height: tinggi });
}

// ---------- Verify keyword (penentu hasil) ----------
export async function verifyObject(page: Page, teks: string | RegExp, kondisi: 'terlihat' | 'tidak-ada' = 'terlihat') {
  const loc = page.getByText(teks).filter({ visible: true });
  if (kondisi === 'terlihat') await expect(loc.first()).toBeVisible();
  else await expect(loc).toHaveCount(0);
}
export async function verifyUrl(page: Page, pola: RegExp) { await expect(page).toHaveURL(pola); }
export async function verifyTitle(page: Page, pola: RegExp) { await expect(page).toHaveTitle(pola); }
export async function verifyMeta(page: Page, property: string, pola: RegExp) {
  const nilai = await page.locator(`meta[property="${property}"], meta[name="${property}"]`).first().getAttribute('content');
  expect(nilai ?? '').toMatch(pola);
}

// ---------- Composite keyword (Domain Bisnis) ----------
export async function SearchProduct(page: Page, kataKunci: string) {
  await selectObject(page, 'teks', /Katalog/);
  await enterValue(page, 'kolomCari', kataKunci);
  await pressKey(page, 'Enter');
}
export async function AddToCart(page: Page) {
  await selectObject(page, 'teks', /Katalog/);
  await page.getByRole('button', { name: /tambah ke keranjang|\+/i }).first().click();
}
export async function OpenCart(page: Page) {
  await page.getByRole('button', { name: /keranjang/i }).filter({ visible: true }).first().click();
}
