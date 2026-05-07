const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const supabase = require('../supabase');
const { mockUsers } = require('../mockDb');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

const generateToken = (user) =>
  jwt.sign({ id: user.id, email: user.email, role: user.role || 'customer' }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

// ── POST /api/auth/signup ─────────────────────────────────────────────────────
router.post(
  '/signup',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { name, email, password } = req.body;

      if (supabase) {
        // Check if user already exists
        const { data: existing } = await supabase.from('users').select('id').eq('email', email).single();
        if (existing) return res.status(409).json({ message: 'Email already registered.' });

        const hashedPassword = await bcrypt.hash(password, 12);

        const { data: user, error } = await supabase
          .from('users')
          .insert([{ name, email, password: hashedPassword, role: 'customer' }])
          .select()
          .single();

        if (error) throw error;

        const token = generateToken(user);
        return res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
      }

      // ── MOCK FALLBACK ──
      const exists = mockUsers.find(u => u.email === email);
      if (exists) return res.status(409).json({ message: 'Email already registered.' });

      const hashedPassword = await bcrypt.hash(password, 12);
      const newUser = { id: Date.now(), name, email, password: hashedPassword, role: 'customer' };
      mockUsers.push(newUser);
      const token = generateToken(newUser);
      res.status(201).json({ token, user: { id: newUser.id, name, email, role: 'customer' } });
    } catch (err) {
      next(err);
    }
  }
);

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { email, password } = req.body;

      if (supabase) {
        const { data: user, error } = await supabase.from('users').select('*').eq('email', email).single();
        if (error || !user) return res.status(401).json({ message: 'Invalid credentials.' });

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return res.status(401).json({ message: 'Invalid credentials.' });

        const token = generateToken(user);
        return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
      }

      // ── MOCK FALLBACK ──
      const user = mockUsers.find(u => u.email === email);
      if (!user) return res.status(401).json({ message: 'Invalid credentials.' });

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) return res.status(401).json({ message: 'Invalid credentials.' });

      const token = generateToken(user);
      res.json({ token, user: { id: user.id, name: user.name, email, role: user.role } });
    } catch (err) {
      next(err);
    }
  }
);

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
router.get('/me', auth, async (req, res, next) => {
  try {
    if (supabase) {
      const { data: user, error } = await supabase.from('users').select('id, name, email, role, avatar').eq('id', req.user.id).single();
      if (error || !user) return res.status(404).json({ message: 'User not found.' });
      return res.json(user);
    }

    // MOCK
    const user = mockUsers.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
