#!/usr/bin/env node
/**
 * Official-link checker.
 *
 * Reaches every published scheme's official source and application URL and
 * reports the HTTP result. Many government portals block automated clients
 * with 403/429 responses; those are reported as warnings, not failures, unless
 * --strict is passed.
 *
 * Usage:
 *   npm run check
 *   npm run check -- --strict
 *   npm run check -- --limit=20
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const db = require('../config/db');

const STRICT = process.argv.includes('--strict');
const LIMIT_ARG = process.argv.find((arg) => arg.startsWith('--limit='));
const LIMIT = LIMIT_ARG ? Math.max(1, Number(LIMIT_ARG.split('=')[1]) || 0) : 0;
const CONCURRENCY = 5;
const TIMEOUT_MS = 25000;

const BLOCKED = new Set([401, 403, 405, 429]);

function classify(status) {
  if (status >= 200 && status < 300) return 'ok';
  if (BLOCKED.has(status)) return 'blocked';
  if (status === 404 || status === 410) return 'missing';
  if (status >= 300 && status < 400) return 'redirect';
  return 'error';
}

async function fetchLink(entry) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const startedAt = Date.now();
  try {
    const response = await fetch(entry.url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; SchemeSeekerLinkChecker/1.0; +https://github.com/sayan-jagulia/scheme)',
        accept: 'text/html,application/xhtml+xml,application/pdf,*/*;q=0.8'
      }
    });
    return {
      ...entry,
      status: response.status,
      finalUrl: response.url,
      category: classify(response.status),
      ms: Date.now() - startedAt
    };
  } catch (error) {
    const cause = error.cause || {};
    return {
      ...entry,
      status: 0,
      category: 'unreachable',
      ms: Date.now() - startedAt,
      error: error.name === 'AbortError'
        ? 'timeout'
        : (cause.code || cause.message || error.message || 'network error')
    };
  } finally {
    clearTimeout(timer);
  }
}

async function pool(items, worker, size) {
  const results = [];
  let index = 0;
  async function run() {
    while (index < items.length) {
      const current = items[index++];
      results.push(await worker(current));
    }
  }
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, run));
  return results;
}

(async () => {
  const [rows] = await db.query(
    `SELECT id, slug, name, source_url, application_url
     FROM schemes
     WHERE is_active = 1 AND verification_status IN ('verified', 'partially_verified', 'stale')
     ORDER BY name`
  );

  const byUrl = new Map();
  for (const row of rows) {
    for (const [kind, url] of [['source', row.source_url], ['application', row.application_url]]) {
      if (!url) continue;
      if (!/^https?:\/\//i.test(url)) {
        byUrl.set(url, { url, kind, schemes: [...(byUrl.get(url)?.schemes || []), row.name], invalid: true });
        continue;
      }
      const existing = byUrl.get(url) || { url, kinds: new Set(), schemes: [] };
      existing.kinds.add(kind);
      if (!existing.schemes.includes(row.name)) existing.schemes.push(row.name);
      byUrl.set(url, existing);
    }
  }

  let entries = [...byUrl.values()].map((entry) => ({
    url: entry.url,
    kind: [...(entry.kinds || [])].join('+'),
    schemes: entry.schemes,
    invalid: Boolean(entry.invalid)
  }));
  if (LIMIT) entries = entries.slice(0, LIMIT);

  console.log(`\nSchemeSeeker official-link check — ${entries.length} unique URL(s) from ${rows.length} published scheme(s)\n${'='.repeat(72)}`);

  const results = await pool(entries, async (entry) => {
    if (entry.invalid) {
      return { ...entry, status: 0, category: 'invalid', ms: 0, error: 'not an http(s) URL' };
    }
    const result = await fetchLink(entry);
    const label = String(result.status || result.category).padEnd(5);
    console.log(`${label} ${result.url}${result.finalUrl && result.finalUrl !== result.url ? ` -> ${result.finalUrl}` : ''}`);
    return result;
  }, CONCURRENCY);

  const counts = results.reduce((acc, result) => {
    acc[result.category] = (acc[result.category] || 0) + 1;
    return acc;
  }, {});

  const problems = results.filter((result) => ['invalid', 'missing', 'error', 'unreachable'].includes(result.category));
  const blocked = results.filter((result) => result.category === 'blocked');

  console.log(`${'='.repeat(72)}`);
  console.log(`Results: ${results.length} checked`);
  for (const [category, count] of Object.entries(counts).sort()) {
    console.log(`  ${category.padEnd(12)} ${count}`);
  }

  if (blocked.length) {
    console.log(`\nBlocked to automated checks (open manually to confirm):`);
    for (const result of blocked) {
      console.log(`  HTTP ${result.status}  ${result.url}  [${result.schemes.join('; ')}]`);
    }
  }

  if (problems.length) {
    console.log(`\nNeeds attention:`);
    for (const result of problems) {
      console.log(`  ${result.category.toUpperCase()} ${result.status || ''} ${result.url}${result.error ? ` (${result.error})` : ''}  [${result.schemes.join('; ')}]`);
    }
  }

  console.log('');
  if (STRICT && problems.length) {
    console.log('Strict mode: failing because some official links did not resolve.');
    process.exit(1);
  }
  console.log('Link check complete. Blocked portals are listed above for manual review.');
  process.exit(0);
})().catch((error) => {
  console.error('Link check failed:', error);
  process.exit(1);
});
