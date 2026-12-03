import { describe, it, expect, vi, beforeEach } from 'vitest';

const signed = vi.fn(async (path: string) => ({ data: { signedUrl: `https://signed/${path}` }, error: null }));
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    storage: { from: () => ({ createSignedUrl: signed }) },
  }),
}));

import {
  parseThumbnails,
  parseProductDeliverables,
  buildProductDeliveryItems,
  generateProductSignedUrl,
} from '@/lib/supabase';

beforeEach(() => signed.mockClear());

describe('WB-SUPA parseThumbnails', () => {
  it('WB-30 empty -> []', () => expect(parseThumbnails('')).toEqual([]));
  it('WB-31 plain URL -> [url] (trimmed)', () => expect(parseThumbnails('  http://a/x.jpg ')).toEqual(['http://a/x.jpg']));
  it('WB-32 JSON array', () => expect(parseThumbnails('["a","b"]')).toEqual(['a', 'b']));
  it('WB-33 JSON array drops non-string and empty entries', () => expect(parseThumbnails('["a",1,"",null,"b"]')).toEqual(['a', 'b']));
  it('WB-34 malformed JSON starting with [ -> [raw]', () => expect(parseThumbnails('[oops')).toEqual(['[oops']));
});

describe('WB-SUPA parseProductDeliverables', () => {
  it('WB-35 empty', () => expect(parseProductDeliverables('')).toEqual({ files: [], links: [], original_price: null }));
  it('WB-36 storage path -> files', () => expect(parseProductDeliverables('a/b.pdf').files).toEqual(['a/b.pdf']));
  it('WB-37 http(s) URL -> links', () => {
    expect(parseProductDeliverables('https://x.y/z').links).toEqual(['https://x.y/z']);
    expect(parseProductDeliverables('http://x.y/z').links).toEqual(['http://x.y/z']);
  });
  it('WB-38 JSON object with files, links, original_price', () => {
    expect(parseProductDeliverables('{"files":["f1"],"links":["https://l"],"original_price":50000}'))
      .toEqual({ files: ['f1'], links: ['https://l'], original_price: 50000 });
  });
  it('WB-39 filters blank/non-string entries; negative/0 original_price -> null', () => {
    const r = parseProductDeliverables('{"files":["a"," ",3],"links":[null,"https://l"],"original_price":-5}');
    expect(r).toEqual({ files: ['a'], links: ['https://l'], original_price: null });
  });
  it('WB-40 broken JSON starting with { -> treated as a file path', () => {
    expect(parseProductDeliverables('{broken').files).toEqual(['{broken']);
  });
  it('WB-41 JSON with non-array files/links -> empty arrays', () => {
    expect(parseProductDeliverables('{"files":"x","links":5}')).toEqual({ files: [], links: [], original_price: null });
  });
});

describe('WB-SUPA buildProductDeliveryItems / generateProductSignedUrl', () => {
  it('WB-42 single file keeps plain title and signs the path', async () => {
    const r = await buildProductDeliveryItems({ productTitle: 'Ebook', quantity: 1, rawFilePath: 'x/e.pdf' });
    expect(r).toEqual([{ productTitle: 'Ebook', quantity: 1, signedDownloadUrl: 'https://signed/x/e.pdf' }]);
  });
  it('WB-43 single external link labelled (Link Akses Produk), not signed', async () => {
    const r = await buildProductDeliveryItems({ productTitle: 'Notion', quantity: 1, rawFilePath: 'https://notion.so/x' });
    expect(r[0].productTitle).toBe('Notion (Link Akses Produk)');
    expect(signed).not.toHaveBeenCalled();
  });
  it('WB-44 multiple files numbered', async () => {
    const r = await buildProductDeliveryItems({ productTitle: 'Pack', quantity: 2, rawFilePath: '{"files":["a","b"]}' });
    expect(r.map((i) => i.productTitle)).toEqual(['Pack — File 1', 'Pack — File 2']);
    expect(r.every((i) => i.quantity === 2)).toBe(true);
  });
  it('WB-45 file + link mix -> link label numbered', async () => {
    const r = await buildProductDeliveryItems({ productTitle: 'Mix', quantity: 1, rawFilePath: '{"files":["a"],"links":["https://l"]}' });
    expect(r.map((i) => i.productTitle)).toEqual(['Mix — File 1', 'Mix — Link Akses 1']);
  });
  it('WB-46 empty deliverable -> []', async () => {
    expect(await buildProductDeliveryItems({ productTitle: 'T', quantity: 1, rawFilePath: '' })).toEqual([]);
  });
  it('WB-47 signed URL requested with 7-day expiry and download:true', async () => {
    await generateProductSignedUrl('p.pdf');
    expect(signed).toHaveBeenCalledWith('p.pdf', 604800, { download: true });
  });
  it('WB-48 storage error -> throws descriptive error', async () => {
    signed.mockResolvedValueOnce({ data: null, error: { message: 'nope' } } as never);
    await expect(generateProductSignedUrl('p.pdf')).rejects.toThrow(/nope/);
  });
});
