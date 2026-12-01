const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { requireUser } = require('../middleware/auth');

const GENDERS = ['male', 'female', 'other'];
const AREAS = ['rural', 'urban'];
const CASTES = ['general', 'sc', 'st', 'obc', 'ews', 'minority'];
const OCCUPATIONS = ['farmer', 'student', 'unemployed', 'salaried', 'self_employed', 'daily_wage', 'homemaker', 'retired', 'artisan', 'entrepreneur', 'unorganised_worker', 'other'];
const EDUCATION = ['none', 'class_5', 'class_8', 'class_10', 'class_12', 'graduate', 'post_graduate'];

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function cleanText(value, max = 120) {
  return String(value == null ? '' : value).trim().slice(0, max);
}

function optionalNumber(value, min, max) {
  if (value === '' || value == null) return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) return undefined;
  return number;
}

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => (error ? reject(error) : resolve()));
  });
}

function validateRegistration(body) {
  const errors = [];
  const name = cleanText(body.name, 100);
  const email = normalizeEmail(body.email);
  const password = String(body.password || '');
  if (name.length < 2) errors.push('Name must be at least 2 characters.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.push('Enter a valid email address.');
  if (password.length < 8) errors.push('Password must be at least 8 characters.');
  if (password.length > 128) errors.push('Password is too long.');
  if (body.gender && !GENDERS.includes(body.gender)) errors.push('Invalid gender.');
  if (body.area && !AREAS.includes(body.area)) errors.push('Invalid rural/urban selection.');
  if (body.caste_category && !CASTES.includes(body.caste_category)) errors.push('Invalid social category.');
  if (body.occupation && !OCCUPATIONS.includes(body.occupation)) errors.push('Invalid occupation.');
  if (body.education_level && !EDUCATION.includes(body.education_level)) errors.push('Invalid education level.');
  const age = optionalNumber(body.age, 0, 120);
  const income = optionalNumber(body.annual_income, 0, 1000000000);
  if (age === undefined) errors.push('Age must be between 0 and 120.');
  if (income === undefined) errors.push('Income must be a positive number.');
  return { errors, name, email, password, age, income };
}

router.post('/register', async (req, res) => {
  try {
    const { errors, name, email, password, age, income } = validateRegistration(req.body || {});
    if (errors.length) return res.status(400).json({ success: false, message: errors[0], errors });

    const [existing] = await db.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length) return res.status(409).json({ success: false, message: 'An account with this email already exists.' });

    const password_hash = await bcrypt.hash(password, 12);
    const [result] = await db.query(
      `INSERT INTO users
       (name, email, password_hash, age, gender, annual_income, occupation, education_level,
        caste_category, district, state, area, disability, beneficiary_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, email, password_hash, age,
        GENDERS.includes(req.body.gender) ? req.body.gender : null,
        income,
        OCCUPATIONS.includes(req.body.occupation) ? req.body.occupation : null,
        EDUCATION.includes(req.body.education_level) ? req.body.education_level : null,
        CASTES.includes(req.body.caste_category) ? req.body.caste_category : null,
        cleanText(req.body.district, 100) || null,
        cleanText(req.body.state, 80) || 'west bengal',
        AREAS.includes(req.body.area) ? req.body.area : null,
        req.body.disability === true || req.body.disability === 'true' ? 1 : 0,
        cleanText(req.body.beneficiary_status, 50) || null
      ]
    );

    await regenerateSession(req);
    req.session.userId = result.insertId;
    req.session.userName = name;
    req.session.adminId = null;

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      user: { id: result.insertId, name, email }
    });
  } catch (error) {
    console.error('Register error:', error.message);
    res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || '');
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const [users] = await db.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
    const user = users[0];
    const isMatch = user ? await bcrypt.compare(password, user.password_hash) : false;
    if (!user || !isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    await regenerateSession(req);
    req.session.userId = user.id;
    req.session.userName = user.name;
    req.session.adminId = null;

    res.json({
      success: true,
      message: 'Signed in successfully.',
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ success: false, message: 'Sign-in failed. Please try again.' });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy((error) => {
    if (error) return res.status(500).json({ success: false, message: 'Sign-out failed.' });
    res.clearCookie('schemeseeker.sid');
    res.json({ success: true, message: 'Signed out successfully.' });
  });
});

router.get('/profile', requireUser, async (req, res) => {
  try {
    const [users] = await db.query(
      `SELECT id, name, email, age, gender, annual_income, occupation, education_level,
              caste_category, district, state, area, disability, beneficiary_status, created_at, updated_at
       FROM users WHERE id = ? LIMIT 1`,
      [req.session.userId]
    );
    if (!users.length) return res.status(404).json({ success: false, message: 'Account not found.' });
    res.json({ success: true, user: users[0] });
  } catch (error) {
    console.error('Profile error:', error.message);
    res.status(500).json({ success: false, message: 'Could not load your profile.' });
  }
});

router.put('/profile', requireUser, async (req, res) => {
  try {
    const body = req.body || {};
    const name = cleanText(body.name, 100);
    if (name.length < 2) return res.status(400).json({ success: false, message: 'Name must be at least 2 characters.' });
    const age = optionalNumber(body.age, 0, 120);
    const income = optionalNumber(body.annual_income, 0, 1000000000);
    if (age === undefined) return res.status(400).json({ success: false, message: 'Age must be between 0 and 120.' });
    if (income === undefined) return res.status(400).json({ success: false, message: 'Income must be a positive number.' });

    await db.query(
      `UPDATE users SET name = ?, age = ?, gender = ?, annual_income = ?, occupation = ?,
        education_level = ?, caste_category = ?, district = ?, state = ?, area = ?,
        disability = ?, beneficiary_status = ? WHERE id = ?`,
      [
        name, age,
        GENDERS.includes(body.gender) ? body.gender : null,
        income,
        OCCUPATIONS.includes(body.occupation) ? body.occupation : null,
        EDUCATION.includes(body.education_level) ? body.education_level : null,
        CASTES.includes(body.caste_category) ? body.caste_category : null,
        cleanText(body.district, 100) || null,
        cleanText(body.state, 80) || 'west bengal',
        AREAS.includes(body.area) ? body.area : null,
        body.disability === true || body.disability === 'true' ? 1 : 0,
        cleanText(body.beneficiary_status, 50) || null,
        req.session.userId
      ]
    );
    req.session.userName = name;
    res.json({ success: true, message: 'Profile updated.' });
  } catch (error) {
    console.error('Profile update error:', error.message);
    res.status(500).json({ success: false, message: 'Could not update your profile.' });
  }
});

router.put('/password', requireUser, async (req, res) => {
  try {
    const current = String(req.body?.currentPassword || '');
    const next = String(req.body?.newPassword || '');
    if (next.length < 8) return res.status(400).json({ success: false, message: 'New password must be at least 8 characters.' });
    const [users] = await db.query('SELECT password_hash FROM users WHERE id = ? LIMIT 1', [req.session.userId]);
    if (!users.length) return res.status(404).json({ success: false, message: 'Account not found.' });
    const match = await bcrypt.compare(current, users[0].password_hash);
    if (!match) return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    const hash = await bcrypt.hash(next, 12);
    await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, req.session.userId]);
    res.json({ success: true, message: 'Password updated.' });
  } catch (error) {
    console.error('Password update error:', error.message);
    res.status(500).json({ success: false, message: 'Could not update password.' });
  }
});

router.get('/saved-schemes', requireUser, async (req, res) => {
  try {
    const [saved] = await db.query(
      `SELECT s.id, s.slug, s.name, s.short_name, s.scope, s.state, s.scheme_status,
              s.benefits_summary, s.verification_status, s.last_verified_at,
              c.name AS category_name, c.icon AS category_icon, ss.saved_at
       FROM saved_schemes ss
       JOIN schemes s ON ss.scheme_id = s.id
       JOIN scheme_categories c ON s.category_id = c.id
       WHERE ss.user_id = ? AND s.is_active = 1
       ORDER BY ss.saved_at DESC`,
      [req.session.userId]
    );
    res.json({ success: true, savedSchemes: saved });
  } catch (error) {
    console.error('Saved schemes error:', error.message);
    res.status(500).json({ success: false, message: 'Could not load saved schemes.' });
  }
});

router.post('/save-scheme', requireUser, async (req, res) => {
  try {
    const schemeId = Number(req.body?.scheme_id);
    if (!Number.isInteger(schemeId) || schemeId < 1) {
      return res.status(400).json({ success: false, message: 'A valid scheme is required.' });
    }
    const [schemes] = await db.query('SELECT id FROM schemes WHERE id = ? AND is_active = 1 LIMIT 1', [schemeId]);
    if (!schemes.length) return res.status(404).json({ success: false, message: 'Scheme not found.' });
    await db.query('INSERT IGNORE INTO saved_schemes (user_id, scheme_id) VALUES (?, ?)', [req.session.userId, schemeId]);
    res.json({ success: true, message: 'Scheme saved.' });
  } catch (error) {
    console.error('Save scheme error:', error.message);
    res.status(500).json({ success: false, message: 'Could not save the scheme.' });
  }
});

router.delete('/save-scheme/:id', requireUser, async (req, res) => {
  try {
    const schemeId = Number(req.params.id);
    if (!Number.isInteger(schemeId) || schemeId < 1) {
      return res.status(400).json({ success: false, message: 'Invalid scheme.' });
    }
    await db.query('DELETE FROM saved_schemes WHERE user_id = ? AND scheme_id = ?', [req.session.userId, schemeId]);
    res.json({ success: true, message: 'Scheme removed from saved list.' });
  } catch (error) {
    console.error('Remove saved scheme error:', error.message);
    res.status(500).json({ success: false, message: 'Could not remove the scheme.' });
  }
});

module.exports = router;
