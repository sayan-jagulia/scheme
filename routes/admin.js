const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const router = express.Router();
const db = require('../config/db');
const { requireAdmin, requireRole } = require('../middleware/auth');
const { validateSchemeInput, dbValues, diffFields, JSON_FIELDS } = require('../services/scheme-input');
const { mapScheme } = require('../services/schemes');
const cache = require('../services/cache');

const DOCUMENT_TYPES = {
  'application/pdf': '.pdf',
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp'
};

const documentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    if (!DOCUMENT_TYPES[file.mimetype]) {
      return callback(new Error('Upload a PDF, PNG, JPEG or WebP file.'));
    }
    callback(null, true);
  }
});

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => (error ? reject(error) : resolve()));
  });
}

async function audit(connection, schemeId, adminId, action, changed = [], previous = {}, next = {}, note = null) {
  await connection.query(
    `INSERT INTO scheme_history
     (scheme_id, admin_id, action, changed_fields, previous_values, new_values, note)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      schemeId, adminId, action,
      JSON.stringify(changed), JSON.stringify(previous), JSON.stringify(next),
      note
    ]
  );
}

// POST /api/admin/login
router.post('/login', async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || '');
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }
    const [admins] = await db.query('SELECT * FROM admins WHERE email = ? LIMIT 1', [email]);
    const admin = admins[0];
    const match = admin ? await bcrypt.compare(password, admin.password_hash) : false;
    if (!admin || !match) {
      return res.status(401).json({ success: false, message: 'Invalid administrator credentials.' });
    }
    if (!admin.is_active) {
      return res.status(403).json({ success: false, message: 'This administrator account is disabled.' });
    }

    await db.query('UPDATE admins SET last_login_at = NOW() WHERE id = ?', [admin.id]);
    await regenerateSession(req);
    req.session.adminId = admin.id;
    req.session.adminName = admin.name;
    req.session.adminRole = admin.role;
    req.session.userId = null;

    res.json({
      success: true,
      message: 'Administrator signed in.',
      admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role }
    });
  } catch (error) {
    console.error('Admin login error:', error.message);
    res.status(500).json({ success: false, message: 'Administrator sign-in failed.' });
  }
});

// POST /api/admin/setup — only works when no administrator exists.
router.post('/setup', async (req, res) => {
  try {
    const [[count]] = await db.query('SELECT COUNT(*) AS total FROM admins');
    if (Number(count.total) > 0) {
      return res.status(403).json({ success: false, message: 'Setup is closed because an administrator already exists.' });
    }
    const expectedKey = process.env.ADMIN_SETUP_KEY;
    if (!expectedKey) {
      return res.status(503).json({ success: false, message: 'ADMIN_SETUP_KEY is not configured.' });
    }
    const suppliedKey = String(req.headers['x-setup-key'] || req.body?.setupKey || '');
    if (suppliedKey.length !== expectedKey.length ||
        !crypto.timingSafeEqual(Buffer.from(suppliedKey), Buffer.from(expectedKey))) {
      return res.status(403).json({ success: false, message: 'Invalid setup key.' });
    }
    const name = String(req.body?.name || '').trim().slice(0, 100);
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || '');
    if (name.length < 2) return res.status(400).json({ success: false, message: 'Name is required.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ success: false, message: 'A valid email is required.' });
    if (password.length < 10) return res.status(400).json({ success: false, message: 'Password must be at least 10 characters.' });

    const hash = await bcrypt.hash(password, 12);
    const [result] = await db.query(
      'INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, hash, 'super_admin']
    );
    res.status(201).json({ success: true, message: 'Administrator created.', admin: { id: result.insertId, name, email, role: 'super_admin' } });
  } catch (error) {
    console.error('Admin setup error:', error.message);
    res.status(500).json({ success: false, message: 'Administrator setup failed.' });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy((error) => {
    if (error) return res.status(500).json({ success: false, message: 'Sign-out failed.' });
    res.clearCookie('schemeseeker.sid');
    res.json({ success: true, message: 'Signed out.' });
  });
});

router.get('/me', requireAdmin, (req, res) => {
  res.json({ success: true, admin: req.admin });
});

router.get('/stats', requireAdmin, async (req, res) => {
  try {
    const [[schemes]] = await db.query(
      `SELECT COUNT(*) AS total,
              SUM(is_active = 1) AS active,
              SUM(scope = 'central') AS central,
              SUM(scope = 'state') AS state,
              SUM(verification_status = 'verified') AS verified,
              SUM(verification_status = 'partially_verified') AS partial,
              SUM(verification_status = 'unverified') AS unverified,
              SUM(verification_status = 'stale') AS stale,
              SUM(next_review_at IS NOT NULL AND next_review_at <= CURDATE()) AS review_due
       FROM schemes`
    );
    const [[users]] = await db.query('SELECT COUNT(*) AS total FROM users');
    const [[saves]] = await db.query('SELECT COUNT(*) AS total FROM saved_schemes');
    const [[pending]] = await db.query("SELECT COUNT(*) AS total FROM pending_updates WHERE status = 'pending'");
    const [categories] = await db.query(
      `SELECT c.name, c.slug, COUNT(s.id) AS scheme_count
       FROM scheme_categories c
       LEFT JOIN schemes s ON s.category_id = c.id AND s.is_active = 1
       GROUP BY c.id ORDER BY scheme_count DESC, c.name`
    );
    const [recentHistory] = await db.query(
      `SELECT h.id, h.action, h.changed_fields, h.created_at, s.name AS scheme_name, a.name AS admin_name
       FROM scheme_history h
       LEFT JOIN schemes s ON h.scheme_id = s.id
       LEFT JOIN admins a ON h.admin_id = a.id
       ORDER BY h.created_at DESC LIMIT 8`
    );
    res.json({
      success: true,
      stats: {
        totalSchemes: Number(schemes.total || 0),
        activeSchemes: Number(schemes.active || 0),
        centralSchemes: Number(schemes.central || 0),
        stateSchemes: Number(schemes.state || 0),
        verified: Number(schemes.verified || 0),
        partiallyVerified: Number(schemes.partial || 0),
        unverified: Number(schemes.unverified || 0),
        stale: Number(schemes.stale || 0),
        reviewDue: Number(schemes.review_due || 0),
        totalUsers: Number(users.total || 0),
        totalSaves: Number(saves.total || 0),
        pendingUpdates: Number(pending.total || 0),
        categoryStats: categories,
        recentHistory
      }
    });
  } catch (error) {
    console.error('Admin stats error:', error.message);
    res.status(500).json({ success: false, message: 'Could not load dashboard statistics.' });
  }
});

router.get('/categories', requireAdmin, async (req, res) => {
  try {
    const [categories] = await db.query('SELECT * FROM scheme_categories ORDER BY sort_order, name');
    res.json({ success: true, categories });
  } catch (error) {
    console.error('Admin categories error:', error.message);
    res.status(500).json({ success: false, message: 'Could not load categories.' });
  }
});

router.get('/users', requireAdmin, async (req, res) => {
  try {
    const [users] = await db.query(
      `SELECT id, name, email, age, gender, annual_income, occupation, education_level,
              caste_category, district, state, area, disability, created_at
       FROM users ORDER BY created_at DESC LIMIT 500`
    );
    res.json({ success: true, users });
  } catch (error) {
    console.error('Admin users error:', error.message);
    res.status(500).json({ success: false, message: 'Could not load users.' });
  }
});

router.get('/audit', requireAdmin, async (req, res) => {
  try {
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 50));
    const [rows] = await db.query(
      `SELECT h.id, h.scheme_id, h.action, h.changed_fields, h.previous_values, h.new_values,
              h.note, h.created_at, s.name AS scheme_name, a.name AS admin_name, a.email AS admin_email
       FROM scheme_history h
       LEFT JOIN schemes s ON h.scheme_id = s.id
       LEFT JOIN admins a ON h.admin_id = a.id
       ORDER BY h.created_at DESC LIMIT ?`,
      [limit]
    );
    res.json({ success: true, history: rows });
  } catch (error) {
    console.error('Audit error:', error.message);
    res.status(500).json({ success: false, message: 'Could not load audit history.' });
  }
});

// Admin scheme list, including inactive and unverified records.
router.get('/schemes', requireAdmin, async (req, res) => {
  try {
    const page = Math.min(10000, Math.max(1, Number(req.query.page) || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const offset = (page - 1) * limit;
    const where = ['1=1'];
    const params = [];
    if (req.query.search) {
      const term = `%${String(req.query.search).trim().toLowerCase()}%`;
      where.push('(LOWER(s.name) LIKE ? OR LOWER(s.department) LIKE ? OR LOWER(s.slug) LIKE ?)');
      params.push(term, term, term);
    }
    if (req.query.scope && ['central', 'state'].includes(req.query.scope)) {
      where.push('s.scope = ?');
      params.push(req.query.scope);
    }
    if (req.query.status) {
      where.push('s.scheme_status = ?');
      params.push(req.query.status);
    }
    if (req.query.verification) {
      where.push('s.verification_status = ?');
      params.push(req.query.verification);
    }
    if (req.query.active === '0' || req.query.active === '1') {
      where.push('s.is_active = ?');
      params.push(Number(req.query.active));
    }
    if (req.query.category) {
      where.push('s.category_id = ?');
      params.push(Number(req.query.category));
    }
    const whereSql = where.join(' AND ');
    const [rows] = await db.query(
      `SELECT s.id, s.slug, s.name, s.scope, s.state, s.scheme_status, s.verification_status,
              s.is_active, s.is_featured, s.last_verified_at, s.next_review_at, s.data_version,
              s.updated_at, c.name AS category_name
       FROM schemes s JOIN scheme_categories c ON s.category_id = c.id
       WHERE ${whereSql}
       ORDER BY s.updated_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    const [[count]] = await db.query(
      `SELECT COUNT(*) AS total FROM schemes s WHERE ${whereSql}`, params
    );
    res.json({
      success: true,
      schemes: rows,
      pagination: { page, limit, total: Number(count.total), pages: Math.max(1, Math.ceil(Number(count.total) / limit)) }
    });
  } catch (error) {
    console.error('Admin schemes error:', error.message);
    res.status(500).json({ success: false, message: 'Could not load schemes.' });
  }
});

router.get('/schemes/:id', requireAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT s.*, c.name AS category_name, c.slug AS category_slug
       FROM schemes s JOIN scheme_categories c ON s.category_id = c.id
       WHERE s.id = ? LIMIT 1`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Scheme not found.' });
    const [history] = await db.query(
      `SELECT h.*, a.name AS admin_name FROM scheme_history h
       LEFT JOIN admins a ON h.admin_id = a.id
       WHERE h.scheme_id = ? ORDER BY h.created_at DESC LIMIT 30`,
      [req.params.id]
    );
    const [checks] = await db.query(
      `SELECT v.*, a.name AS checked_by_name FROM verification_checks v
       LEFT JOIN admins a ON v.checked_by = a.id
       WHERE v.scheme_id = ? ORDER BY v.checked_at DESC LIMIT 20`,
      [req.params.id]
    );
    const [documents] = await db.query(
      `SELECT d.id, d.file_name, d.original_name, d.mime_type, d.file_size, d.sha256,
              d.created_at, a.name AS uploaded_by_name
       FROM scheme_documents d
       LEFT JOIN admins a ON d.uploaded_by = a.id
       WHERE d.scheme_id = ? ORDER BY d.created_at DESC`,
      [req.params.id]
    );
    res.json({ success: true, scheme: mapScheme(rows[0]), history, checks, documents });
  } catch (error) {
    console.error('Admin scheme detail error:', error.message);
    res.status(500).json({ success: false, message: 'Could not load the scheme.' });
  }
});

// Verification documents are stored in the database so uploads survive
// serverless deployments. Only signed-in administrators can list or download.
router.post('/schemes/:id/documents', requireAdmin, requireRole('super_admin', 'admin', 'reviewer'), (req, res) => {
  documentUpload.single('document')(req, res, async (uploadError) => {
    if (uploadError) {
      const message = uploadError.code === 'LIMIT_FILE_SIZE'
        ? 'The document is larger than 4 MB.'
        : uploadError.message;
      return res.status(400).json({ success: false, message });
    }
    try {
      if (!req.file) return res.status(400).json({ success: false, message: 'Choose a document to upload.' });
      const [rows] = await db.query('SELECT id, slug, name FROM schemes WHERE id = ? LIMIT 1', [req.params.id]);
      if (!rows.length) return res.status(404).json({ success: false, message: 'Scheme not found.' });
      const scheme = rows[0];
      const extension = DOCUMENT_TYPES[req.file.mimetype];
      const safeBase = String(req.file.originalname || 'document')
        .replace(/\.[^.]+$/, '')
        .replace(/[^a-z0-9-_]+/gi, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 80) || 'document';
      const fileName = `${scheme.slug}-${Date.now()}-${safeBase}${extension}`;
      const hash = crypto.createHash('sha256').update(req.file.buffer).digest('hex');
      const [result] = await db.query(
        `INSERT INTO scheme_documents
         (scheme_id, file_name, original_name, mime_type, file_size, file_data, sha256, uploaded_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [scheme.id, fileName, req.file.originalname.slice(0, 255), req.file.mimetype, req.file.size, req.file.buffer, hash, req.admin.id]
      );
      await audit(db, scheme.id, req.admin.id, 'document_uploaded', ['document'], {}, {
        document_id: result.insertId, file_name: fileName, file_size: req.file.size
      }, `Uploaded verification document ${req.file.originalname}.`);
      cache.clear();
      res.status(201).json({
        success: true,
        message: 'Document uploaded.',
        document: {
          id: result.insertId, file_name: fileName, original_name: req.file.originalname,
          mime_type: req.file.mimetype, file_size: req.file.size, sha256: hash,
          uploaded_by_name: req.admin.name
        }
      });
    } catch (error) {
      console.error('Document upload error:', error.message);
      res.status(500).json({ success: false, message: 'Could not store the document.' });
    }
  });
});

router.get('/schemes/:id/documents', requireAdmin, async (req, res) => {
  try {
    const [documents] = await db.query(
      `SELECT d.id, d.file_name, d.original_name, d.mime_type, d.file_size, d.sha256,
              d.created_at, a.name AS uploaded_by_name
       FROM scheme_documents d
       LEFT JOIN admins a ON d.uploaded_by = a.id
       WHERE d.scheme_id = ? ORDER BY d.created_at DESC`,
      [req.params.id]
    );
    res.json({ success: true, documents });
  } catch (error) {
    console.error('Document list error:', error.message);
    res.status(500).json({ success: false, message: 'Could not load documents.' });
  }
});

router.get('/documents/:id/download', requireAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT file_name, original_name, mime_type, file_data FROM scheme_documents WHERE id = ? LIMIT 1',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Document not found.' });
    const document = rows[0];
    res.setHeader('Content-Type', document.mime_type);
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(document.original_name)}`);
    res.setHeader('Cache-Control', 'private, no-store');
    res.send(document.file_data);
  } catch (error) {
    console.error('Document download error:', error.message);
    res.status(500).json({ success: false, message: 'Could not download the document.' });
  }
});

router.delete('/documents/:id', requireAdmin, requireRole('super_admin', 'admin'), async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, scheme_id, file_name, original_name FROM scheme_documents WHERE id = ? LIMIT 1',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Document not found.' });
    const document = rows[0];
    await db.query('DELETE FROM scheme_documents WHERE id = ?', [document.id]);
    await audit(db, document.scheme_id, req.admin.id, 'document_deleted', ['document'], {
      document_id: document.id, file_name: document.file_name
    }, {}, `Deleted verification document ${document.original_name}.`);
    cache.clear();
    res.json({ success: true, message: 'Document deleted.' });
  } catch (error) {
    console.error('Document delete error:', error.message);
    res.status(500).json({ success: false, message: 'Could not delete the document.' });
  }
});

router.post('/schemes', requireAdmin, requireRole('super_admin', 'admin'), async (req, res) => {
  const connection = await db.getConnection();
  try {
    const { errors, record } = await validateSchemeInput(req.body || {});
    if (errors.length) return res.status(400).json({ success: false, message: errors[0], errors });
    await connection.beginTransaction();
    const columns = Object.keys(record).filter((key) => key !== 'slug');
    const allColumns = ['slug', ...columns, 'created_by', 'updated_by'];
    const values = [record.slug, ...dbValues(record, columns), req.admin.id, req.admin.id];
    const [result] = await connection.query(
      `INSERT INTO schemes (${allColumns.map((column) => `\`${column}\``).join(', ')})
       VALUES (${allColumns.map(() => '?').join(', ')})`,
      values
    );
    await audit(connection, result.insertId, req.admin.id, 'created', Object.keys(record), {}, record, 'Scheme created.');
    await connection.commit();
    cache.clear();
    res.status(201).json({ success: true, message: 'Scheme created.', schemeId: result.insertId, slug: record.slug });
  } catch (error) {
    await connection.rollback().catch(() => {});
    console.error('Create scheme error:', error.message);
    res.status(500).json({ success: false, message: 'Could not create the scheme.' });
  } finally {
    connection.release();
  }
});

router.put('/schemes/:id', requireAdmin, requireRole('super_admin', 'admin'), async (req, res) => {
  const connection = await db.getConnection();
  try {
    const [rows] = await connection.query('SELECT * FROM schemes WHERE id = ? LIMIT 1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Scheme not found.' });
    const before = mapScheme(rows[0]);
    const { errors, record } = await validateSchemeInput(req.body || {}, before);
    if (errors.length) return res.status(400).json({ success: false, message: errors[0], errors });

    const columns = Object.keys(record).filter((key) => key !== 'slug');
    const diff = diffFields(before, record);
    await connection.beginTransaction();
    await connection.query(
      `UPDATE schemes SET ${columns.map((column) => `\`${column}\` = ?`).join(', ')},
        slug = ?, data_version = data_version + 1, updated_by = ?,
        last_verified_at = CASE WHEN ? = 'verified' AND verification_status <> 'verified' THEN NOW() ELSE last_verified_at END
       WHERE id = ?`,
      [...dbValues(record, columns), record.slug, req.admin.id, record.verification_status, req.params.id]
    );
    if (diff.changed.length) {
      await audit(connection, Number(req.params.id), req.admin.id, 'updated', diff.changed, diff.previous, diff.next, req.body.note || null);
    }
    await connection.commit();
    cache.clear();
    res.json({ success: true, message: 'Scheme updated.', changed: diff.changed });
  } catch (error) {
    await connection.rollback().catch(() => {});
    console.error('Update scheme error:', error.message);
    res.status(500).json({ success: false, message: 'Could not update the scheme.' });
  } finally {
    connection.release();
  }
});

router.delete('/schemes/:id', requireAdmin, requireRole('super_admin', 'admin'), async (req, res) => {
  const connection = await db.getConnection();
  try {
    const [rows] = await connection.query('SELECT * FROM schemes WHERE id = ? LIMIT 1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Scheme not found.' });
    const before = mapScheme(rows[0]);
    const hard = req.query.hard === '1' || req.query.hard === 'true';

    if (hard) {
      if (req.admin.role !== 'super_admin') {
        return res.status(403).json({ success: false, message: 'Only a super administrator can permanently delete a scheme.' });
      }
      await connection.beginTransaction();
      await connection.query('DELETE FROM schemes WHERE id = ?', [req.params.id]);
      await audit(connection, null, req.admin.id, 'deleted', ['all'], before, {}, `Permanently deleted ${before.name}.`);
      await connection.commit();
      cache.clear();
      return res.json({ success: true, message: 'Scheme permanently deleted.' });
    }

    await connection.beginTransaction();
    await connection.query('UPDATE schemes SET is_active = 0, updated_by = ? WHERE id = ?', [req.admin.id, req.params.id]);
    await audit(connection, Number(req.params.id), req.admin.id, 'deactivated', ['is_active'], { is_active: before.is_active }, { is_active: false }, req.body?.note || null);
    await connection.commit();
    cache.clear();
    res.json({ success: true, message: 'Scheme deactivated. It remains in admin history.' });
  } catch (error) {
    await connection.rollback().catch(() => {});
    console.error('Delete scheme error:', error.message);
    res.status(500).json({ success: false, message: 'Could not delete the scheme.' });
  } finally {
    connection.release();
  }
});

router.post('/schemes/:id/verify', requireAdmin, requireRole('super_admin', 'admin', 'reviewer'), async (req, res) => {
  const connection = await db.getConnection();
  try {
    const [rows] = await connection.query('SELECT * FROM schemes WHERE id = ? LIMIT 1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Scheme not found.' });
    const before = mapScheme(rows[0]);
    const result = ['unchanged', 'changed', 'unreachable', 'manual'].includes(req.body?.result) ? req.body.result : 'manual';
    const verification = ['verified', 'partially_verified', 'unverified', 'stale'].includes(req.body?.verification_status)
      ? req.body.verification_status
      : (result === 'unreachable' ? 'stale' : 'verified');
    const notes = String(req.body?.notes || '').trim().slice(0, 5000) || null;
    const sourceUrl = String(req.body?.source_url || before.source_url).trim().slice(0, 500);
    const nextReview = /^\d{4}-\d{2}-\d{2}$/.test(String(req.body?.next_review_at || ''))
      ? req.body.next_review_at
      : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    await connection.beginTransaction();
    await connection.query(
      `INSERT INTO verification_checks
       (scheme_id, source_url, http_status, result, notes, checked_by, next_review_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.params.id, sourceUrl, req.body?.http_status || null, result, notes, req.admin.id, nextReview]
    );
    await connection.query(
      `UPDATE schemes SET verification_status = ?, verification_notes = ?, last_verified_at = NOW(),
        next_review_at = ?, data_version = data_version + 1, updated_by = ?
       WHERE id = ?`,
      [verification, notes, nextReview, req.admin.id, req.params.id]
    );
    await audit(
      connection, Number(req.params.id), req.admin.id, 'verified',
      ['verification_status', 'last_verified_at', 'next_review_at', 'verification_notes'],
      { verification_status: before.verification_status, last_verified_at: before.last_verified_at, next_review_at: before.next_review_at, verification_notes: before.verification_notes },
      { verification_status: verification, last_verified_at: new Date().toISOString(), next_review_at: nextReview, verification_notes: notes },
      `Source check recorded: ${result}.`
    );
    await connection.commit();
    cache.clear();
    res.json({ success: true, message: 'Verification recorded.', verification_status: verification, next_review_at: nextReview });
  } catch (error) {
    await connection.rollback().catch(() => {});
    console.error('Verify scheme error:', error.message);
    res.status(500).json({ success: false, message: 'Could not record verification.' });
  } finally {
    connection.release();
  }
});

router.get('/schemes/:id/history', requireAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT h.*, a.name AS admin_name, a.email AS admin_email
       FROM scheme_history h LEFT JOIN admins a ON h.admin_id = a.id
       WHERE h.scheme_id = ? ORDER BY h.created_at DESC LIMIT 100`,
      [req.params.id]
    );
    res.json({ success: true, history: rows });
  } catch (error) {
    console.error('Scheme history error:', error.message);
    res.status(500).json({ success: false, message: 'Could not load history.' });
  }
});

router.get('/verification-queue', requireAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT s.id, s.slug, s.name, s.scope, s.verification_status, s.last_verified_at,
              s.next_review_at, s.source_url, c.name AS category_name
       FROM schemes s JOIN scheme_categories c ON s.category_id = c.id
       WHERE s.is_active = 1 AND (
         s.verification_status IN ('stale', 'unverified') OR
         s.next_review_at IS NULL OR s.next_review_at <= CURDATE() OR
         s.last_verified_at IS NULL OR s.last_verified_at < DATE_SUB(NOW(), INTERVAL 180 DAY)
       )
       ORDER BY s.next_review_at IS NULL DESC, s.next_review_at ASC, s.last_verified_at ASC
       LIMIT 100`
    );
    res.json({ success: true, queue: rows });
  } catch (error) {
    console.error('Verification queue error:', error.message);
    res.status(500).json({ success: false, message: 'Could not load the verification queue.' });
  }
});

router.post('/schemes/:id/check-source', requireAdmin, requireRole('super_admin', 'admin', 'reviewer'), async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM schemes WHERE id = ? LIMIT 1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Scheme not found.' });
    const scheme = rows[0];
    const sourceUrl = String(req.body?.source_url || scheme.source_url);
    if (!/^https?:\/\//i.test(sourceUrl)) {
      return res.status(400).json({ success: false, message: 'A valid http(s) source URL is required.' });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    let response;
    try {
      response = await fetch(sourceUrl, {
        signal: controller.signal,
        redirect: 'follow',
        headers: { 'user-agent': 'SchemeSeekerVerificationBot/1.0 (+https://schemeseeker.local)' }
      });
    } finally {
      clearTimeout(timeout);
    }

    const httpStatus = response.status;
    let hash = null;
    let result = 'unreachable';
    let notes = `HTTP ${httpStatus}.`;
    if (response.ok) {
      const buffer = Buffer.from(await response.arrayBuffer());
      hash = crypto.createHash('sha256').update(buffer).digest('hex');
      const [previous] = await db.query(
        `SELECT content_hash FROM verification_checks
         WHERE scheme_id = ? AND content_hash IS NOT NULL
         ORDER BY checked_at DESC LIMIT 1`,
        [scheme.id]
      );
      if (!previous.length) {
        result = 'manual';
        notes = `HTTP ${httpStatus}. First automated check; baseline hash recorded for future comparisons.`;
      } else if (previous[0].content_hash === hash) {
        result = 'unchanged';
        notes = `HTTP ${httpStatus}. Source content hash is unchanged since the last check.`;
      } else {
        result = 'changed';
        notes = `HTTP ${httpStatus}. Source content changed since the last check; human review required.`;
      }
    } else {
      notes = `HTTP ${httpStatus}. The official source could not be read; review manually.`;
    }

    const nextReview = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    await db.query(
      `INSERT INTO verification_checks
       (scheme_id, source_url, http_status, content_hash, result, notes, checked_by, next_review_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [scheme.id, sourceUrl, httpStatus, hash, result, notes, req.admin.id, nextReview]
    );

    let pendingId = null;
    if (result === 'changed') {
      const [pending] = await db.query(
        `INSERT INTO pending_updates (scheme_id, scheme_name, change_type, old_data, new_data, status)
         VALUES (?, ?, 'source_changed', ?, ?, 'pending')`,
        [scheme.id, scheme.name, `last_checked:${scheme.last_verified_at || 'never'}`, `hash:${hash}`]
      );
      pendingId = pending.insertId;
    }

    res.json({ success: true, result, http_status: httpStatus, hash, notes, pending_update_id: pendingId, next_review_at: nextReview });
  } catch (error) {
    console.error('Source check error:', error.message);
    res.status(502).json({ success: false, message: 'Could not reach the official source. Record the check manually.' });
  }
});

router.get('/pending-updates', requireAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, s.slug AS scheme_slug, a.name AS reviewed_by_name
       FROM pending_updates p
       LEFT JOIN schemes s ON p.scheme_id = s.id
       LEFT JOIN admins a ON p.reviewed_by = a.id
       WHERE p.status = 'pending' ORDER BY p.created_at DESC LIMIT 100`
    );
    res.json({ success: true, updates: rows });
  } catch (error) {
    console.error('Pending updates error:', error.message);
    res.status(500).json({ success: false, message: 'Could not load pending updates.' });
  }
});

router.post('/pending-updates/:id/:action', requireAdmin, requireRole('super_admin', 'admin', 'reviewer'), async (req, res) => {
  try {
    const action = req.params.action;
    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Action must be approve or reject.' });
    }
    const [rows] = await db.query('SELECT * FROM pending_updates WHERE id = ? LIMIT 1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Pending update not found.' });
    const status = action === 'approve' ? 'approved' : 'rejected';
    await db.query(
      'UPDATE pending_updates SET status = ?, reviewed_by = ?, reviewed_at = NOW() WHERE id = ?',
      [status, req.admin.id, req.params.id]
    );
    res.json({ success: true, message: `Update ${status}.`, status });
  } catch (error) {
    console.error('Pending update action error:', error.message);
    res.status(500).json({ success: false, message: 'Could not update the review status.' });
  }
});

module.exports = router;
