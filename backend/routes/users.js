const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const supabase = require('../supabase');
const { mockUsers, products } = require('../mockDb');

// ── GET /api/users/profile ────────────────────────────────────────────────────
router.get('/profile', auth, async (req, res, next) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('users')
        .select('id, name, email, role, avatar, phone, created_at')
        .eq('id', req.user.id)
        .single();
      if (error || !data) return res.status(404).json({ message: 'User not found.' });
      return res.json(data);
    }

    const user = mockUsers.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    next(err);
  }
});

// ── PUT /api/users/profile ────────────────────────────────────────────────────
router.put('/profile', auth, async (req, res, next) => {
  try {
    const { name, phone, avatar } = req.body;

    if (supabase) {
      const { data, error } = await supabase
        .from('users')
        .update({ name, phone, avatar, updated_at: new Date().toISOString() })
        .eq('id', req.user.id)
        .select('id, name, email, role, phone, avatar')
        .single();
      if (error) throw error;
      return res.json(data);
    }

    // MOCK
    const user = mockUsers.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (name) user.name = name;
    if (phone) user.phone = phone;
    res.json({ id: user.id, name: user.name, email: user.email });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/users/wishlist ───────────────────────────────────────────────────
router.get('/wishlist', auth, async (req, res, next) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('wishlist')
        .select('*, products(*)')
        .eq('user_id', req.user.id);
      if (error) throw error;
      return res.json(data.map(item => item.products));
    }
    res.json([]);
  } catch (err) {
    next(err);
  }
});

// ── POST /api/users/wishlist ──────────────────────────────────────────────────
router.post('/wishlist', auth, async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: 'productId is required.' });

    if (supabase) {
      // Toggle — if exists, remove; if not, add
      const { data: existing } = await supabase
        .from('wishlist')
        .select('id')
        .eq('user_id', req.user.id)
        .eq('product_id', productId)
        .single();

      if (existing) {
        await supabase.from('wishlist').delete().eq('id', existing.id);
        return res.json({ message: 'Removed from wishlist.', wishlisted: false });
      } else {
        await supabase.from('wishlist').insert([{ user_id: req.user.id, product_id: productId }]);
        return res.json({ message: 'Added to wishlist.', wishlisted: true });
      }
    }

    res.json({ message: 'Wishlist toggled (mock).', wishlisted: true });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/users/addresses ──────────────────────────────────────────────────
router.get('/addresses', auth, async (req, res, next) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', req.user.id)
        .order('is_default', { ascending: false });
      if (error) throw error;
      return res.json(data);
    }
    res.json([]);
  } catch (err) {
    next(err);
  }
});

// ── POST /api/users/addresses ─────────────────────────────────────────────────
router.post('/addresses', auth, async (req, res, next) => {
  try {
    const { name, line1, city, state, pincode, phone, isDefault } = req.body;

    if (supabase) {
      // If this is default, remove default from others first
      if (isDefault) {
        await supabase.from('addresses').update({ is_default: false }).eq('user_id', req.user.id);
      }

      const { data, error } = await supabase
        .from('addresses')
        .insert([{ user_id: req.user.id, name, line1, city, state, pincode, phone, is_default: isDefault || false }])
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    res.status(201).json({ id: Date.now(), name, line1, city, state, pincode, phone, is_default: isDefault });
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/users/addresses/:id ──────────────────────────────────────────
router.delete('/addresses/:id', auth, async (req, res, next) => {
  try {
    if (supabase) {
      const { error } = await supabase.from('addresses').delete().eq('id', req.params.id).eq('user_id', req.user.id);
      if (error) throw error;
      return res.json({ message: 'Address deleted.' });
    }
    res.json({ message: 'Address deleted (mock).' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
