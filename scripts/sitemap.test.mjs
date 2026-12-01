import test from 'node:test';
import assert from 'node:assert/strict';
import { isExcluded, sitemapXml } from './sitemap.mjs';

test('sitemap leaves out redirects, noindex pages and the raw archive', () => {
  assert.equal(isExcluded('publications/', '<head><title>Publications</title></head>'), false);
  assert.equal(isExcluded('old_entry/publication/ye-2022/', '<title>x</title>'), true);
  assert.equal(isExcluded('legacy/', '<title>Archive</title>'), true);
  assert.equal(isExcluded('Posts/x/', '<meta http-equiv="refresh" content="0;url=/posts/">'), true);
  assert.equal(isExcluded('draft/', '<meta name="robots" content="noindex">'), true);
});

test('sitemap XML escapes locations', () => {
  const xml = sitemapXml(['https://example.org/a?b=1&c=2']);
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<loc>https:\/\/example\.org\/a\?b=1&amp;c=2<\/loc>/);
});
