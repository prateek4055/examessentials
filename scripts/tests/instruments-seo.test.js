import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { instrumentSeo, instrumentSlug, instrumentIndexSeo, relatedInCategory, instrumentImageUrl } from '../../src/lib/instrumentSeo.js';

const dataset = JSON.parse(fs.readFileSync('public/medortho/instruments/instruments_data.json', 'utf8'));
const { instruments } = dataset;
const categoryMap = new Map((dataset.categories || []).map(category => [category.id, category.name]));
const index = fs.readFileSync('dist/medortho/instruments/index.html', 'utf8');
const xml = fs.readFileSync('public/sitemap-instruments.xml', 'utf8');

test('every instrument has a crawlable directory link, sitemap entry and original image', () => {
  for (const item of instruments) {
    const slug = instrumentSlug(item.name);
    assert.ok(index.includes(`href="/medortho/instruments/${slug}"`), slug);
    assert.ok(xml.includes(`/medortho/instruments/${slug}</loc>`), slug);
    const image = instrumentImageUrl(item.imageName);
    if (image) assert.ok(fs.existsSync(`public${decodeURIComponent(image)}`), item.imageName);
    else assert.ok(!xml.includes(`<image:loc>https://examessentials.in/medortho/instruments/images/${encodeURIComponent(item.imageName)}</image:loc>`));
  }
});

test('all instrument HTML matches client metadata and contains useful source content', () => {
  const titles = new Set();
  for (const item of instruments) {
    const seo = instrumentSeo({ ...item, categoryName: categoryMap.get(item.categoryId) || 'Surgical Instruments' });
    const html = fs.readFileSync(`dist/medortho/instruments/${instrumentSlug(item.name)}/index.html`, 'utf8');
    assert.equal((html.match(/rel="canonical"/g) || []).length, 1, item.name);
    assert.equal((html.match(/name="description"/g) || []).length, 1, item.name);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, item.name);
    assert.ok(html.includes(`href="${seo.canonical}"`));
    assert.ok(!html.includes('noindex'));
    const schemas = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
    assert.ok(schemas.some(s => s['@type'] === 'FAQPage'), 'Each instrument must expose visible FAQ content');
    assert.deepEqual(schemas, seo.schemas);
    titles.add(seo.title);
  }
  assert.equal(titles.size, instruments.length);
  assert.ok(index.includes(instrumentIndexSeo.canonical));
});

test('related instruments link onward through each category instead of a fixed first six', () => {
  for (const item of instruments) {
    const siblings = instruments.filter(i => i.categoryId === item.categoryId);
    const links = relatedInCategory(instruments, item, 'categoryId', 6);
    assert.ok(!links.some(i => i.id === item.id));
    if (siblings.length > 1) {
      const previous = siblings[(siblings.indexOf(item) + siblings.length - 1) % siblings.length];
      assert.ok(relatedInCategory(instruments, previous, 'categoryId', 6).some(i => i.id === item.id));
    }
  }
});
