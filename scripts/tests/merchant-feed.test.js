import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('Merchant feed is a TSV with distinct digital-note and physical-poster labels', () => {
  const feed = fs.readFileSync('public/merchant-feed.tsv', 'utf8').trim().split('\n');
  assert.ok(feed.length > 1, 'feed must contain products');
  assert.equal(feed[0].split('\t')[0], 'id');
  const labels = new Set(feed.slice(1).map(row => row.split('\t')[9]));
  assert.ok(labels.has('digital-notes'));
  assert.ok(labels.has('physical-poster'));
  for (const row of feed.slice(1)) {
    const fields = row.split('\t');
    assert.equal(fields.length, 10);
    assert.match(fields[5], /^in stock$/);
    assert.match(fields[7], / INR$/);
    assert.match(fields[3], /^https:\/\/examessentials\.in\//);
    assert.match(fields[4], /^https:\/\/examessentials\.in\//);
  }
});

import { merchantImage } from '../merchant-image.js';

test('only verified note identities map from the broken products prefix', () => {
  const rows = fs.readFileSync('public/merchant-feed.tsv', 'utf8').split('\n').filter(r => r.includes('digital-notes'));
  assert.equal(rows.length, 10);
  for (const row of rows) {
    const [id,,,,url] = row.split('\t');
    const old = url.replace('product-images/', 'product-images/products/');
    assert.notEqual(old, url);
    assert.equal(merchantImage(id, old), url);
    assert.equal(merchantImage(id, old.replace('examessentials.in/supabase-api','jfqjeqgwbpnnzdgcpbzw.supabase.co')), url);
    assert.equal(merchantImage('other', old), old);
    assert.equal(merchantImage(id, old.replace('examessentials.in/supabase-api','jewjjbrdriccunhyoxww.supabase.co')), url);
    const foreign = old.replace('examessentials.in/supabase-api','other.supabase.co');
    assert.equal(merchantImage(id, foreign), foreign);
    const nested = old.replace('products/', 'products/nested/');
    assert.equal(merchantImage(id, nested), nested);
  }
});
