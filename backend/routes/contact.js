const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const supabase = require('../supabase');

// ── POST /api/contact ─────────────────────────────────────────────────────────
router.post('/', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('subject').notEmpty().withMessage('Subject is required'),
  body('message').isLength({ min: 10 }).withMessage('Message must be at least 10 characters'),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });

    const { name, email, subject, message } = req.body;
    const timestamp = new Date().toISOString();

    if (supabase) {
      const { error } = await supabase.from('contact_submissions').insert([{
        name, email, subject, message, created_at: timestamp,
      }]);
      if (error) throw error;
      return res.json({
        success: true,
        message: `Thank you ${name}! We have received your message and will respond within 24 hours.`,
      });
    }

    // MOCK — just log and respond
    console.log(`📩 New Contact Form Submission:`);
    console.log(`   Name   : ${name}`);
    console.log(`   Email  : ${email}`);
    console.log(`   Subject: ${subject}`);
    console.log(`   Message: ${message}`);
    console.log(`   Time   : ${timestamp}\n`);

    res.json({
      success: true,
      message: `Thank you ${name}! We have received your message and will respond within 24 hours.`,
    });
  } catch (err) { next(err); }
});

// ── GET /api/contact ──────────────────────────────────── ADMIN (view submissions)
// (Intentionally left as a simple admin query — no middleware to keep it lightweight)
router.get('/', async (req, res, next) => {
  try {
    const adminToken = req.headers['x-admin-token'];
    if (adminToken !== process.env.ADMIN_SECRET) return res.status(403).json({ message: 'Forbidden.' });

    if (supabase) {
      const { data, error } = await supabase.from('contact_submissions').select('*').order('created_at', { ascending: false }).limit(50);
      if (error) throw error;
      return res.json(data);
    }

    res.json([]);
  } catch (err) { next(err); }
});

module.exports = router;
