#!/usr/bin/env node
/**
 * Scheduled source check (human review required).
 *
 * Fetches official source pages for records that are due for review, records a
 * content hash in verification_checks, and queues a pending update when a
 * source changes. It never edits public scheme data: an administrator must
 * review the change in the dashboard before anything is published.
 *
 * Usage:
 *   npm run source-check
 *   npm run source-check -- --limit=20
 *   npm run source-check -- --id=12
 *   npm run source-check -- --dry-run
 */
const path = require('path');
const crypto = require('crypto');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const db = require('../config/db');

const LIMIT = (() => {
  const arg = process.argv.find((value) => value.startsWith('--limit='));
  return arg ? Math.max(1, Number(arg.split('=')[1]) || 10) : 10;
})();
const ID_ARG = process.argv.find((value) => value.startsWith('--id='));
const ONLY_ID = ID_ARG ? Number(ID_ARG.split('=')[1]) : null;
const DRY_RUN = process.argv.includes('--dry-run');
const TIMEOUT_MS = 20000;

async function checkSource(scheme) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(scheme.source_url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; SchemeSeekerVerificationBot/1.0; +https://github.com/sayan-jagulia/scheme)',
        accept: 'text/html,application/xhtml+xml,application/pdf,*/*;q=0.8'
      }
    });
    if (!response.ok) {
      return { result: 'unreachable', status: response.status, hash: null, notes: `HTTP ${response.status}. The official source could not be read; manual review required.` };
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    const hash = crypto.createHash('sha256').update(buffer).digest('hex');
    const [previous] = await db.query(
      `SELECT content_hash FROM verification_checks
       WHERE scheme_id = ? AND content_hash IS NOT NULL
       ORDER BY checked_at DESC LIMIT 1`,
      [scheme.id]
    );
    if (!previous.length) {
      return { result: 'manual', status: response.status, hash, notes: 'First automated check; baseline hash recorded for future comparisons.' };
    }
    if (previous[0].content_hash === hash) {
      return { result: 'unchanged', status: response.status, hash, notes: 'Source content hash is unchanged since the last automated check.' };
    }
    return { result: 'changed', status: response.status, hash, notes: 'Source content changed since the last check. A human must review before public data is updated.' };
  } catch (error) {
    const cause = error.cause || {};
    return {
      result: 'unreachable',
      status: null,
      hash: null,
      notes: `Source check failed (${error.name === 'AbortError' ? 'timeout' : cause.code || error.message}). Manual review required.`
    };
  } finally {
    clearTimeout(timer);
  }
}

(async () => {
  let sql = `SELECT id, slug, name, source_url, next_review_at, verification_status
     FROM schemes
     WHERE is_active = 1 AND verification_status IN ('verified', 'partially_verified', 'stale')`;
  const params = [];
  if (ONLY_ID) {
    sql += ' AND id = ?';
    params.push(ONLY_ID);
  } else {
    sql += ' AND (next_review_at IS NULL OR next_review_at <= CURDATE())';
  }
  sql += ' ORDER BY next_review_at IS NULL DESC, next_review_at ASC LIMIT ?';
  params.push(LIMIT);

  const [schemes] = await db.query(sql, params);
  console.log(`\nSchemeSeeker scheduled source check — ${schemes.length} record(s)${DRY_RUN ? ' (dry run)' : ''}\n${'='.repeat(70)}`);

  const summary = { checked: 0, unchanged: 0, changed: 0, manual: 0, unreachable: 0, queued: 0, skipped: 0 };

  for (const scheme of schemes) {
    process.stdout.write(`${scheme.name} … `);
    const check = await checkSource(scheme);
    summary.checked += 1;
    summary[check.result] = (summary[check.result] || 0) + 1;
    console.log(`${check.result}${check.status ? ` (HTTP ${check.status})` : ''}`);

    if (DRY_RUN) {
      summary.skipped += 1;
      continue;
    }

    const nextReview = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    await db.query(
      `INSERT INTO verification_checks
       (scheme_id, source_url, http_status, content_hash, result, notes, checked_by, next_review_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL, ?)`,
      [scheme.id, scheme.source_url, check.status, check.hash, check.result, check.notes, nextReview]
    );

    await db.query(
      `INSERT INTO scheme_history
       (scheme_id, admin_id, action, changed_fields, previous_values, new_values, note)
       VALUES (?, NULL, 'source_check', ?, ?, ?, ?)`,
      [
        scheme.id,
        JSON.stringify(['source_check']),
        JSON.stringify({ verification_status: scheme.verification_status }),
        JSON.stringify({ result: check.result, http_status: check.status }),
        check.notes
      ]
    );

    if (check.result === 'changed') {
      const [existing] = await db.query(
        `SELECT id FROM pending_updates
         WHERE scheme_id = ? AND change_type = 'source_changed' AND status = 'pending'
         LIMIT 1`,
        [scheme.id]
      );
      if (existing.length) {
        console.log('  already queued for review; no duplicate created.');
      } else {
        await db.query(
          `INSERT INTO pending_updates (scheme_id, scheme_name, change_type, old_data, new_data, status)
           VALUES (?, ?, 'source_changed', ?, ?, 'pending')`,
          [scheme.id, scheme.name, `source:${scheme.source_url}`, `hash:${check.hash}`]
        );
        summary.queued += 1;
        console.log('  queued for human review.');
      }
    }
  }

  console.log(`${'='.repeat(70)}`);
  console.log(`Checked ${summary.checked}: ${summary.unchanged} unchanged, ${summary.changed} changed, ${summary.manual} baseline, ${summary.unreachable} unreachable.`);
  if (summary.queued) console.log(`${summary.queued} change(s) added to the admin review queue.`);
  if (DRY_RUN) console.log('Dry run: no verification checks, audit entries or queue items were written.');
  console.log('No public scheme data was changed by this job.');
  process.exit(0);
})().catch((error) => {
  console.error('Scheduled source check failed:', error);
  process.exit(1);
});
