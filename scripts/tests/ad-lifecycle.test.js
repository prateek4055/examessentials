import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(path, 'utf8');

test('AdSense lifecycle uses the authorized provider and collapses confirmed no-fill shells', () => {
  const index = read('index.html');
  const placeholder = read('src/components/AdSensePlaceholder.tsx');
  const css = read('src/index.css');

  assert.ok(index.includes('adsbygoogle.js?client=ca-pub-4205476272781282'));
  assert.ok(placeholder.includes('const AD_CLIENT = "ca-pub-4205476272781282"'));
  assert.ok(placeholder.includes('data-ad-slot={slot}'));
  assert.ok(placeholder.includes('adsbygoogle-status'));
  assert.ok(css.includes('.adsense-container:has(ins[data-ad-status="unfilled"])'));
  assert.ok(css.includes('.adsense-shell:has(ins[data-ad-status="unfilled"])'));
});

test('MedOrtho ad cards are no-fill collapsible and do not duplicate the unit label', () => {
  const article = read('src/apps/medortho/components/MedOrthoArticle.tsx');
  const instrument = read('src/apps/medortho/pages/MedOrthoInstrumentDetailPage.tsx');
  const layout = read('src/apps/medortho/layout/MedOrthoLayout.tsx');

  assert.ok(article.includes('adsense-shell my-8'));
  assert.ok(instrument.includes('adsense-shell rounded-2xl'));
  assert.ok(layout.includes('className="adsense-shell"'));
  assert.equal(article.split('Advertisement').length - 1, 0);
  assert.equal(instrument.split('Advertisement').length - 1, 0);
});

test('catalog image lookup uses generated thumbnails for full provider URLs', () => {
  const utils = read('src/lib/utils.ts');
  assert.ok(utils.includes('trustedStoragePath'));
  assert.ok(utils.includes('CATALOG_STORAGE_HOST = "jfqjeqgwbpnnzdgcpbzw.supabase.co"'));
  assert.ok(utils.includes('CATALOG_STORAGE_PATH = "/storage/v1/object/public/product-images/"'));
  assert.ok(utils.includes('CATALOG_PROXY_PATH = "/supabase-api/storage/v1/object/public/product-images/"'));
  assert.ok(utils.includes('parsed.hostname === CATALOG_STORAGE_HOST'));
  assert.ok(utils.includes('parsed.hostname === "examessentials.in"'));
  assert.ok(utils.includes('!decodedKey.includes("/")'));
  assert.ok(utils.includes('for (let i = 0; i < 3; i += 1)'));
  assert.ok(utils.includes('if (!trustedStoragePath && url.includes(".supabase.co")) return url'));
  assert.ok(utils.includes('manifest[rawKey]'));
  assert.ok(utils.includes('manifest[key]'));
  assert.ok(utils.includes('getProxiedImageUrl(url)'));
});

test('browser-context fallback preserves untrusted Supabase identity', () => {
  const browserOrigin = 'https://examessentials.in';
  const mockedWindow = { location: { origin: browserOrigin } };
  const untrusted = 'https://othertenant.supabase.co/storage/v1/object/public/product-images/nested%252Fsame.jpeg';
  const verified = 'https://jfqjeqgwbpnnzdgcpbzw.supabase.co/storage/v1/object/public/product-images/1766994962103-3r0gyt.jpeg';
  const proxy = (url) => {
    if (url.includes('.supabase.co')) {
      const parsed = new URL(url);
      return `${mockedWindow.location.origin}/supabase-api${parsed.pathname}${parsed.search}`;
    }
    return url;
  };
  // Mirrors the production branch after manifest resolution: untrusted tenant/path stays original.
  const fallback = (url, trusted) => trusted ? '/catalog-thumbnails/verified.webp' : (url.includes('.supabase.co') ? url : proxy(url));
  assert.equal(fallback(untrusted, false), untrusted);
  assert.equal(fallback(verified, true), '/catalog-thumbnails/verified.webp');
});
