#!/usr/bin/env node
/**
 * Creates the TiDB/MySQL database, applies db/schema.sql, seeds the curated
 * catalogue and creates the initial administrator from .env.
 *
 * Usage: npm run db:setup [-- --refresh]
 *   --refresh  also updates existing scheme rows from the curated catalogue
 */
const path = require('path');
const fs = require('fs');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { categories, schemes } = require('../db/catalog');

const DB_NAME = process.env.DB_NAME || 'scheme_finder';
const REFRESH = process.argv.includes('--refresh');

function sslOptions() {
  if (process.env.DB_SSL !== 'true') return undefined;
  const options = {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED === 'true'
  };
  if (process.env.DB_CA_PATH) {
    options.ca = fs.readFileSync(path.resolve(process.env.DB_CA_PATH));
  }
  return options;
}

function baseConfig() {
  return {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    ssl: sslOptions(),
    multipleStatements: false
  };
}

function splitStatements(sql) {
  return sql
    .replace(/^\s*--.*$/gm, '')
    .split(';')
    .map((statement) => statement.trim())
    .filter(Boolean);
}

const SCHEME_COLUMNS = [
  'slug', 'name', 'name_hi', 'name_bn', 'short_name', 'description',
  'description_hi', 'description_bn', 'department', 'department_hi',
  'department_bn', 'category_id', 'scope', 'state', 'beneficiary_types',
  'tags', 'eligibility_summary', 'eligibility_details', 'benefits_summary',
  'benefit_details', 'min_age', 'max_age', 'gender', 'max_income',
  'occupation', 'education_level', 'caste_category', 'area',
  'disability_required', 'beneficiary_status', 'eligibility_rules',
  'documents_required', 'application_mode', 'application_process',
  'online_process', 'offline_process', 'selection_process', 'application_url',
  'source_url', 'source_type', 'deadline', 'benefit_frequency',
  'benefit_duration', 'launched_on', 'scheme_status', 'status_notes', 'faqs',
  'verification_status', 'verification_notes', 'last_verified_at',
  'next_review_at', 'is_featured'
];

const JSON_COLUMNS = new Set([
  'beneficiary_types', 'tags', 'beneficiary_status', 'eligibility_rules',
  'documents_required', 'faqs'
]);

function schemeValues(scheme, categoryId) {
  return SCHEME_COLUMNS.map((column) => {
    if (column === 'category_id') return categoryId;
    const value = scheme[column];
    if (JSON_COLUMNS.has(column)) {
      return value == null ? null : JSON.stringify(value);
    }
    return value === undefined ? null : value;
  });
}

async function main() {
  const server = await mysql.createConnection(baseConfig());
  await server.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await server.end();
  console.log(`Database ready: ${DB_NAME}`);

  const db = await mysql.createConnection({ ...baseConfig(), database: DB_NAME });

  const schemaSql = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
  for (const statement of splitStatements(schemaSql)) {
    await db.query(statement);
  }
  console.log('Schema applied.');

  const categoryIds = new Map();
  for (const category of categories) {
    await db.query(
      `INSERT INTO scheme_categories (slug, name, name_hi, name_bn, icon, description, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name=VALUES(name), name_hi=VALUES(name_hi), name_bn=VALUES(name_bn),
         icon=VALUES(icon), description=VALUES(description), sort_order=VALUES(sort_order)`,
      [category.slug, category.name, category.name_hi, category.name_bn,
        category.icon, category.description, category.sort_order]
    );
    const [rows] = await db.query('SELECT id FROM scheme_categories WHERE slug = ?', [category.slug]);
    categoryIds.set(category.slug, rows[0].id);
  }
  console.log(`Categories seeded: ${categoryIds.size}`);

  let inserted = 0;
  let updated = 0;
  for (const scheme of schemes) {
    const categoryId = categoryIds.get(scheme.category);
    if (!categoryId) throw new Error(`Unknown category "${scheme.category}" for ${scheme.slug}`);

    const values = schemeValues(scheme, categoryId);
    const placeholders = SCHEME_COLUMNS.map(() => '?').join(', ');
    const updates = SCHEME_COLUMNS
      .filter((column) => column !== 'slug')
      .map((column) => `\`${column}\`=VALUES(\`${column}\`)`)
      .join(', ');

    if (REFRESH) {
      const [result] = await db.query(
        `INSERT INTO schemes (${SCHEME_COLUMNS.map((c) => `\`${c}\``).join(', ')})
         VALUES (${placeholders})
         ON DUPLICATE KEY UPDATE ${updates}`,
        values
      );
      if (result.affectedRows === 1) inserted += 1;
      else updated += 1;
    } else {
      const [result] = await db.query(
        `INSERT IGNORE INTO schemes (${SCHEME_COLUMNS.map((c) => `\`${c}\``).join(', ')})
         VALUES (${placeholders})`,
        values
      );
      if (result.affectedRows === 1) inserted += 1;
    }
  }
  console.log(`Schemes inserted: ${inserted}${REFRESH ? `, updated: ${updated}` : ''}`);

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const [existing] = await db.query('SELECT id FROM admins WHERE email = ?', [adminEmail]);
    if (existing.length === 0) {
      const hash = await bcrypt.hash(adminPassword, 12);
      await db.query(
        'INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        ['SchemeSeeker Administrator', adminEmail, hash, 'super_admin']
      );
      console.log(`Initial administrator created: ${adminEmail}`);
    } else {
      console.log(`Administrator already exists: ${adminEmail}`);
    }
  } else {
    console.log('ADMIN_EMAIL/ADMIN_PASSWORD not set; skipped administrator creation.');
  }

  const [[counts]] = await db.query(
    `SELECT COUNT(*) AS total,
            SUM(scope = 'central') AS central,
            SUM(scope = 'state') AS state,
            SUM(verification_status = 'verified') AS verified,
            SUM(verification_status = 'partially_verified') AS partial
     FROM schemes`
  );
  console.log('Catalogue:', counts);
  await db.end();
}

main().catch((error) => {
  console.error('Database setup failed:', error.message);
  if (error.code) console.error('Code:', error.code);
  process.exit(1);
});
