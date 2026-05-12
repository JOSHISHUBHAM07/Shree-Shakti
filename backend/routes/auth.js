const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const supabase = require('../supabase');
const rateLimit = require('../middleware/rateLimit');

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: 'Too many auth requests.' });

// ── POST /api/auth/signup ─────────────────────────────────────────────────────
router.post('/signup', authLimiter, async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: 'name, email, and password are required.' });

    if (!supabase)
      return res.status(503).json({ message: 'Supabase not configured. Use frontend Supabase auth directly.' });

    // Sign up via Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: false,
      user_metadata: { full_name: name },
    });

    if (error) return res.status(400).json({ message: error.message });

    // Upsert into public.users (in case trigger missed)
    await supabase.from('users').upsert({
      id: data.user.id,
      name,
      email,
      role: 'customer',
    }, { onConflict: 'id' });

    return res.status(201).json({ success: true, message: 'Account created. Please check your email to confirm.' });
  } catch (err) { next(err); }
});

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'email and password are required.' });

    if (!supabase)
      return res.status(503).json({ message: 'Supabase not configured. Use frontend Supabase auth directly.' });

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return res.status(401).json({ message: error.message });

    // Fetch profile
    const { data: profile } = await supabase
      .from('users')
      .select('id, name, email, role, avatar')
      .eq('id', data.user.id)
      .single();

    return res.json({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      user: profile || { id: data.user.id, email: data.user.email, role: 'customer' },
    });
  } catch (err) { next(err); }
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
router.get('/me', auth, async (req, res, next) => {
  try {
    if (supabase) {
      const { data: user, error } = await supabase.from('users')
        .select('id, name, email, role, avatar, phone, gender, dob').eq('id', req.user.id).single();
      if (error || !user) {
        // Fallback: return what we have from token
        return res.json({ id: req.user.id, email: req.user.email, role: req.user.role || 'customer' });
      }
      return res.json(user);
    }
    return res.status(500).json({ message: 'Supabase required.' });
  } catch (err) { next(err); }
});

// ── POST /api/auth/logout ─────────────────────────────────────────────────────
router.post('/logout', auth, async (req, res, next) => {
  try {
    // Supabase token revocation is handled on frontend via supabase.auth.signOut()
    return res.json({ success: true, message: 'Logged out.' });
  } catch (err) { next(err); }
});

module.exports = router;
