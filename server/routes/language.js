const router = require('express').Router();
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const LANGS = ['en', 'es', 'hi', 'pt', 'zh', 'fr'];
const OTP_EXPIRY = 10; // minutes
const MAX_ATTEMPTS = 5;
const COOLDOWN = 60; // seconds

const auth = (req, res, next) => req.app.locals.requireAuth(req, res, next);

async function sendOtpEmail(to, otp) {
  if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your_gmail@gmail.com') {
    console.log(`\n📧 ========================`);
    console.log(`   OTP for ${to} : ${otp}`);
    console.log(`   (configure EMAIL_USER in server/.env to send real emails)`);
    console.log(`========================\n`);
    return;
  }
  const t = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: +process.env.EMAIL_PORT,
    secure: false,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
  await t.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: 'Your Language Verification Code — InternHub',
    html: `<div style="font-family:Arial,sans-serif;max-width:460px;margin:auto;padding:32px;border:1px solid #eee;border-radius:12px">
      <h2 style="color:#111">Verify Your Email</h2>
      <p style="color:#555">You requested to switch InternHub to <strong>French</strong>.</p>
      <div style="background:#f5f5ff;border:2px dashed #9c8ff5;border-radius:10px;padding:24px;text-align:center;margin:24px 0">
        <span style="font-size:36px;font-weight:700;letter-spacing:10px;color:#3c3489">${otp}</span>
      </div>
      <p style="color:#999;font-size:13px">Expires in ${OTP_EXPIRY} minutes. Ignore if you didn't request this.</p>
    </div>`,
  });
}

// GET /api/language/status
router.get('/status', auth, async (req, res) => {
  const db = req.app.locals.db;
  try {
    const r = await db.query('SELECT preferred_language,french_verified FROM users WHERE id=$1', [req.user.id]);
    const u = r.rows[0] || {};
    res.json({ success: true, preferred_language: u.preferred_language || 'en', french_verified: !!u.french_verified });
  } catch { res.status(500).json({ success: false, error: 'Server error' }); }
});

// POST /api/language/save
router.post('/save', auth, async (req, res) => {
  const { language } = req.body;
  if (!LANGS.includes(language)) return res.status(400).json({ success: false, error: 'Unsupported language' });
  if (language === 'fr') return res.status(403).json({ success: false, error: 'French requires OTP', requiresOtp: true });
  const db = req.app.locals.db;
  try {
    await db.query('UPDATE users SET preferred_language=$1 WHERE id=$2', [language, req.user.id]);
    res.json({ success: true, language });
  } catch { res.status(500).json({ success: false, error: 'Failed to save' }); }
});

// POST /api/language/send-otp
router.post('/send-otp', auth, async (req, res) => {
  const db = req.app.locals.db;
  try {
    const ur = await db.query('SELECT email,french_verified FROM users WHERE id=$1', [req.user.id]);
    const user = ur.rows[0];
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    if (user.french_verified) return res.json({ success: true, alreadyVerified: true });

    // Cooldown check
    const rc = await db.query(
      `SELECT created_at FROM language_otps WHERE user_id=$1 AND is_used=false AND created_at > NOW()-INTERVAL '${COOLDOWN} seconds' LIMIT 1`,
      [req.user.id]
    );
    if (rc.rows.length) {
      const wait = Math.ceil(COOLDOWN - (Date.now() - new Date(rc.rows[0].created_at)) / 1000);
      return res.status(429).json({ success: false, error: `Wait ${wait}s`, waitSeconds: wait });
    }

    await db.query('UPDATE language_otps SET is_used=true WHERE user_id=$1 AND is_used=false', [req.user.id]);

    const otp = String(crypto.randomInt(100000, 999999));
    const exp = new Date(Date.now() + OTP_EXPIRY * 60 * 1000);
    await db.query('INSERT INTO language_otps (user_id,otp_code,expires_at) VALUES ($1,$2,$3)', [req.user.id, otp, exp]);

    await sendOtpEmail(user.email, otp);
    const masked = user.email.replace(/^(.{2}).*(@.*)$/, '$1***$2');
    res.json({ success: true, maskedEmail: masked, expiresInMinutes: OTP_EXPIRY });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, error: 'Failed to send OTP' });
  }
});

// POST /api/language/verify-otp
router.post('/verify-otp', auth, async (req, res) => {
  const { otp } = req.body;
  if (!otp || !/^\d{6}$/.test(otp)) return res.status(400).json({ success: false, error: 'OTP must be 6 digits' });
  const db = req.app.locals.db;
  try {
    const r = await db.query(
      `SELECT id,otp_code,attempts FROM language_otps WHERE user_id=$1 AND is_used=false AND expires_at>NOW() ORDER BY created_at DESC LIMIT 1`,
      [req.user.id]
    );
    if (!r.rows.length) return res.status(400).json({ success: false, error: 'No active OTP. Request a new one.', code: 'OTP_NOT_FOUND' });

    const rec = r.rows[0];
    if (rec.attempts >= MAX_ATTEMPTS) {
      await db.query('UPDATE language_otps SET is_used=true WHERE id=$1', [rec.id]);
      return res.status(400).json({ success: false, error: 'Max attempts exceeded. Request new OTP.', code: 'MAX_ATTEMPTS' });
    }
    await db.query('UPDATE language_otps SET attempts=attempts+1 WHERE id=$1', [rec.id]);

    const a = crypto.createHash('sha256').update(otp).digest('hex');
    const b = crypto.createHash('sha256').update(rec.otp_code).digest('hex');
    const valid = crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));

    if (!valid) {
      const rem = MAX_ATTEMPTS - (rec.attempts + 1);
      return res.status(400).json({ success: false, error: 'Incorrect OTP', code: 'INVALID_OTP', remainingAttempts: Math.max(0, rem) });
    }

    await db.query('UPDATE language_otps SET is_used=true WHERE id=$1', [rec.id]);
    await db.query('UPDATE users SET preferred_language=$1,french_verified=true WHERE id=$2', ['fr', req.user.id]);
    res.json({ success: true, language: 'fr', french_verified: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, error: 'Verification failed' });
  }
});

module.exports = router;
