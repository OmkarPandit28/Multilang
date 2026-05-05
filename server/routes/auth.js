const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const sign = (user) => jwt.sign(
  { id: user.id, email: user.email },
  process.env.JWT_SECRET || 'dev_secret',
  { expiresIn: '7d' }
);

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ success: false, error: 'All fields required' });
  const db = req.app.locals.db;
  try {
    const ex = await db.query('SELECT id FROM users WHERE email=$1', [email]);
    if (ex.rows.length) return res.status(409).json({ success: false, error: 'Email already registered' });
    const hash = await bcrypt.hash(password, 10);
    const r = await db.query(
      `INSERT INTO users (name,email,password_hash,preferred_language,french_verified)
       VALUES ($1,$2,$3,'en',false) RETURNING id,name,email,preferred_language,french_verified`,
      [name, email, hash]
    );
    const user = r.rows[0];
    res.json({ success: true, token: sign(user), user });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, error: 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ success: false, error: 'Email and password required' });
  const db = req.app.locals.db;
  try {
    const r = await db.query(
      'SELECT id,name,email,password_hash,preferred_language,french_verified FROM users WHERE email=$1',
      [email]
    );
    if (!r.rows.length) return res.status(401).json({ success: false, error: 'Invalid credentials' });
    const user = r.rows[0];
    if (!await bcrypt.compare(password, user.password_hash))
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    delete user.password_hash;
    res.json({ success: true, token: sign(user), user });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Login failed' });
  }
});

// GET /api/auth/me
router.get('/me', (req, res, next) => req.app.locals.requireAuth(req, res, next), async (req, res) => {
  const db = req.app.locals.db;
  try {
    const r = await db.query(
      'SELECT id,name,email,preferred_language,french_verified FROM users WHERE id=$1',
      [req.user.id]
    );
    if (!r.rows.length) return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, user: r.rows[0] });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Failed' });
  }
});

module.exports = router;
