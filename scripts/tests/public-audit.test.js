import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

test('submitted pages have distinct metadata and are reachable from home without JavaScript', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-'));
  try {
    const report = path.join(dir, 'pages.json');
    execFileSync(process.execPath, ['scripts/audit-public-pages.mjs', report]);
    const rows = JSON.parse(fs.readFileSync(report, 'utf8'));
    const pages = new Map(rows.map(row => [new URL(row.href).pathname, row]));
    const reachable = new Set(['/']);
    for (const route of reachable) {
      for (const link of pages.get(route)?.links ?? []) reachable.add(link);
    }
    assert.deepEqual(rows.filter(row => row.issues.length).map(row => row.href), []);
    assert.deepEqual([...pages.keys()].filter(route => !reachable.has(route)), []);
    for (const key of ['title', 'description']) {
      assert.equal(new Set(rows.map(row => row[key])).size, rows.length, key);
    }
    for (const route of ['/contact', '/medposterhub/bulk-orders', '/medanat/explore/muscular']) {
      assert.ok(pages.has(route), route);
    }
    assert.ok(![...pages.keys()].some(route => route.startsWith('/medanat/play/')));
  } finally {
    fs.rmSync(dir, {recursive:true});
  }
});

test('practice links resolve without adding game pages to search', () => {
  const html = fs.readFileSync('dist/medanat/play/lower-limb-bones/type/index.html', 'utf8');
  assert.match(html, /name="robots"[^>]*noindex/);
});

test('instrument sitemap preserves image locations without obsolete tags', () => {
  const xml = fs.readFileSync('dist/sitemap-instruments.xml', 'utf8');
  assert.match(xml, /<image:loc>/);
  assert.doesNotMatch(xml, /<image:(title|caption)>/);
});
