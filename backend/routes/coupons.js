const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const supabase = require('../supabase');

// ── POST /api/coupons/validate ────────────────────────────────────────────────
router.post('/validate', auth, async (req, res, next) => {
  try {
    const { code, cartTotal } = req.body;
    if (!code) return res.status(400).json({ message: 'Coupon code is required.' });

    if (supabase) {
      const { data: coupon, error } = await supabase.from('coupons').select('*').eq('code', code.toUpperCase()).single();
      if (error || !coupon) return res.status(404).json({ message: 'Invalid coupon code.' });

      if (new Date(coupon.expires_at) < new Date()) {
        return res.status(400).json({ message: 'Coupon has expired.' });
      }
      if (coupon.used_count >= coupon.max_uses) {
        return res.status(400).json({ message: 'Coupon usage limit reached.' });
      }
      if (cartTotal < coupon.min_order) {
        return res.status(400).json({ message: `Minimum order amount for this coupon is ₹${coupon.min_order}.` });
      }

      let discount = 0;
      if (coupon.discount_type === 'flat') {
        discount = coupon.discount_value;
      } else if (coupon.discount_type === 'percent') {
        discount = (cartTotal * coupon.discount_value) / 100;
      }

      return res.json({
        code: coupon.code,
        discount: Math.round(discount),
        message: 'Coupon applied successfully!',
      });
    }

    return res.status(500).json({ message: 'Supabase required.' });
  } catch (err) { next(err); }
});

// ── GET /api/coupons ────────────────────────────────────── ADMIN ONLY ─────
router.get('/', auth, adminOnly, async (req, res, next) => {
  try {
    if (supabase) {
      const { data, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return res.json(data);
    }
    return res.status(500).json({ message: 'Supabase required.' });
  } catch (err) { next(err); }
});

// ── POST /api/coupons ───────────────────────────────────── ADMIN ONLY ─────
router.post('/', auth, adminOnly, async (req, res, next) => {
  try {
    const { code, discount_type, discount_value, min_order, max_uses, expires_at } = req.body;
    
    if (!code || !discount_type || !discount_value) {
      return res.status(400).json({ message: 'code, discount_type, and discount_value are required.' });
    }

    if (supabase) {
      const { data, error } = await supabase.from('coupons')
        .insert([{
          code: code.toUpperCase(),
          discount_type,
          discount_value,
          min_order: min_order || 0,
          max_uses: max_uses || 100,
          used_count: 0,
          expires_at: expires_at || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        }])
        .select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }
    return res.status(500).json({ message: 'Supabase required.' });
  } catch (err) { next(err); }
});

module.exports = router;
