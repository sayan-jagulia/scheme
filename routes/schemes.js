const express = require('express');
const router = express.Router();
const db = require('../config/db');
const {
  listSchemes,
  getScheme,
  getRelated,
  getCategories,
  getStats,
  getPopular,
  getRecent,
  suggest,
  getFilterOptions
} = require('../services/schemes');
const { findEligibleSchemes, validateEligibilityInput } = require('../services/eligibility');

function fail(res, status, message) {
  return res.status(status).json({ success: false, message });
}

// GET /api/schemes/categories/all
router.get('/categories/all', async (req, res) => {
  try {
    const categories = await getCategories();
    res.json({ success: true, categories });
  } catch (error) {
    console.error('Categories error:', error.message);
    fail(res, 500, 'Could not load categories.');
  }
});

// GET /api/schemes/stats
router.get('/stats', async (req, res) => {
  try {
    const stats = await getStats();
    res.json({ success: true, stats });
  } catch (error) {
    console.error('Stats error:', error.message);
    fail(res, 500, 'Could not load scheme statistics.');
  }
});

// GET /api/schemes/popular
router.get('/popular', async (req, res) => {
  try {
    const limit = Math.min(12, Math.max(1, Number(req.query.limit) || 6));
    const schemes = await getPopular(limit);
    res.json({ success: true, schemes });
  } catch (error) {
    console.error('Popular schemes error:', error.message);
    fail(res, 500, 'Could not load popular schemes.');
  }
});

// GET /api/schemes/recent
router.get('/recent', async (req, res) => {
  try {
    const limit = Math.min(12, Math.max(1, Number(req.query.limit) || 6));
    const schemes = await getRecent(limit);
    res.json({ success: true, schemes });
  } catch (error) {
    console.error('Recent schemes error:', error.message);
    fail(res, 500, 'Could not load recently updated schemes.');
  }
});

// GET /api/schemes/suggest?q=...
router.get('/suggest', async (req, res) => {
  try {
    const query = String(req.query.q || '').trim();
    if (query.length < 2) return res.json({ success: true, suggestions: [] });
    const suggestions = await suggest(query, 8);
    res.json({ success: true, suggestions });
  } catch (error) {
    console.error('Suggest error:', error.message);
    fail(res, 500, 'Could not load suggestions.');
  }
});

// GET /api/schemes/filters
router.get('/filters', async (req, res) => {
  try {
    const filters = await getFilterOptions();
    res.json({ success: true, filters });
  } catch (error) {
    console.error('Filters error:', error.message);
    fail(res, 500, 'Could not load filters.');
  }
});

// GET /api/schemes?search=&scope=&state=&category=&beneficiary=&sort=&page=&limit=
router.get('/', async (req, res) => {
  try {
    const result = await listSchemes(req.query);
    res.json({ success: true, ...result });
  } catch (error) {
    console.error('List schemes error:', error.message);
    fail(res, 500, 'Could not load schemes.');
  }
});

// POST /api/schemes/find
router.post('/find', async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return fail(res, 400, 'Please provide your eligibility details.');
    }
    const validation = validateEligibilityInput(req.body);
    if (!validation.valid) return fail(res, 400, validation.message);
    const result = await findEligibleSchemes(req.body);
    res.json(result);
  } catch (error) {
    console.error('Eligibility error:', error.message);
    fail(res, 500, 'Could not check eligibility right now. Please try again.');
  }
});

// GET /api/schemes/:id/related
router.get('/:id/related', async (req, res) => {
  try {
    const scheme = await getScheme(req.params.id);
    if (!scheme) return fail(res, 404, 'Scheme not found.');
    const related = await getRelated(scheme, 4);
    res.json({ success: true, related });
  } catch (error) {
    console.error('Related schemes error:', error.message);
    fail(res, 500, 'Could not load related schemes.');
  }
});

// GET /api/schemes/:idOrSlug
router.get('/:idOrSlug', async (req, res) => {
  try {
    const scheme = await getScheme(req.params.idOrSlug);
    if (!scheme) return fail(res, 404, 'Scheme not found.');
    const [related, history] = await Promise.all([
      getRelated(scheme, 4),
      db.query(
        `SELECT action, changed_fields, note, created_at
         FROM scheme_history WHERE scheme_id = ?
         ORDER BY created_at DESC LIMIT 5`,
        [scheme.id]
      ).then(([rows]) => rows).catch(() => [])
    ]);
    res.json({
      success: true,
      scheme,
      related,
      history: history.map((row) => ({
        action: row.action,
        changed_fields: row.changed_fields ? JSON.parse(row.changed_fields) : [],
        note: row.note,
        created_at: row.created_at
      }))
    });
  } catch (error) {
    console.error('Scheme detail error:', error.message);
    fail(res, 500, 'Could not load scheme details.');
  }
});

module.exports = router;
