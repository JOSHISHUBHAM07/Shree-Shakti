const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const supabase = require('../supabase');
const { mockUsers, mockAddresses } = require('../mockDb');

// ── GET /api/users/profile ────────────────────────────────────────────────────
router.get('/profile', auth, async (req, res, next) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('users')
        .select('id, name, email, role, avatar, phone, gender, dob, created_at')
        .eq('id', req.user.id).single();
      if (error || !data) return res.status(404).json({ message: 'User not found.' });
      return res.json(data);
    }

    const user = mockUsers.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    const { password: _, ...safe } = user;
    res.json(safe);
  } catch (err) { next(err); }
});

// ── POST /api/users/make-me-admin ─────────────────────────────────────────────
router.post('/make-me-admin', auth, async (req, res, next) => {
  try {
    if (supabase) {
      const { error } = await supabase.from('users').update({ role: 'admin' }).eq('id', req.user.id);
      if (error) throw error;
      return res.json({ success: true, message: 'You are now an admin.' });
    }
    const user = mockUsers.find(u => u.id === req.user.id);
    if (user) user.role = 'admin';
    res.json({ success: true, message: 'You are now an admin.' });
  } catch (err) { next(err); }
});

// ── PUT /api/users/profile ────────────────────────────────────────────────────
router.put('/profile', auth, async (req, res, next) => {
  try {
    const { name, phone, avatar, gender, dob } = req.body;

    if (supabase) {
      const { data, error } = await supabase
        .from('users')
        .update({ name, phone, avatar, gender, dob, updated_at: new Date().toISOString() })
        .eq('id', req.user.id)
        .select('id, name, email, role, phone, avatar, gender, dob').single();
      if (error) throw error;
      return res.json(data);
    }

    const user = mockUsers.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (gender) user.gender = gender;
    if (dob) user.dob = dob;
    if (avatar) user.avatar = avatar;
    const { password: _, ...safe } = user;
    res.json(safe);
  } catch (err) { next(err); }
});

// ── GET /api/users/notifications ──────────────────────────────────────────────
router.get('/notifications', auth, async (req, res, next) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('users').select('notification_prefs').eq('id', req.user.id).single();
      if (error) throw error;
      return res.json(data?.notification_prefs || { orders: true, offers: true, wishlist: false, newsletter: true });
    }
    res.json({ orders: true, offers: true, wishlist: false, newsletter: true });
  } catch (err) { next(err); }
});

// ── PUT /api/users/notifications ──────────────────────────────────────────────
router.put('/notifications', auth, async (req, res, next) => {
  try {
    const prefs = req.body; // { orders, offers, wishlist, newsletter }

    if (supabase) {
      const { data, error } = await supabase
        .from('users').update({ notification_prefs: prefs, updated_at: new Date().toISOString() })
        .eq('id', req.user.id).select('notification_prefs').single();
      if (error) throw error;
      return res.json(data.notification_prefs);
    }

    res.json(prefs);
  } catch (err) { next(err); }
});

// ── GET /api/users/wishlist ───────────────────────────────────────────────────
router.get('/wishlist', auth, async (req, res, next) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('wishlist').select('*, products(*)').eq('user_id', req.user.id);
      if (error) throw error;
      return res.json(data.map(item => item.products).filter(Boolean));
    }
    res.json([]);
  } catch (err) { next(err); }
});

// ── POST /api/users/wishlist ──────────────────────────────────────────────────
router.post('/wishlist', auth, async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: 'productId is required.' });

    if (supabase) {
      const { data: existing } = await supabase.from('wishlist').select('id')
        .eq('user_id', req.user.id).eq('product_id', productId).single();

      if (existing) {
        await supabase.from('wishlist').delete().eq('id', existing.id);
        return res.json({ message: 'Removed from wishlist.', wishlisted: false });
      }
      await supabase.from('wishlist').insert([{ user_id: req.user.id, product_id: productId }]);
      return res.json({ message: 'Added to wishlist.', wishlisted: true });
    }

    res.json({ message: 'Wishlist toggled (mock).', wishlisted: true });
  } catch (err) { next(err); }
});

// ── GET /api/users/addresses ──────────────────────────────────────────────────
router.get('/addresses', auth, async (req, res, next) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('addresses').select('*').eq('user_id', req.user.id)
        .order('is_default', { ascending: false }).order('created_at', { ascending: false });
      if (error) throw error;
      return res.json(data);
    }
    res.json(mockAddresses.filter(a => a.user_id === req.user.id));
  } catch (err) { next(err); }
});

// ── POST /api/users/addresses ─────────────────────────────────────────────────
router.post('/addresses', auth, async (req, res, next) => {
  try {
    const { name, line1, line2, city, state, pincode, phone, isDefault } = req.body;
    if (!name || !line1 || !city || !pincode || !phone) {
      return res.status(400).json({ message: 'name, line1, city, pincode, and phone are required.' });
    }

    if (supabase) {
      if (isDefault) await supabase.from('addresses').update({ is_default: false }).eq('user_id', req.user.id);
      const { data, error } = await supabase.from('addresses')
        .insert([{ user_id: req.user.id, name, line1, line2, city, state, pincode, phone, is_default: !!isDefault }])
        .select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    const newAddr = { id: `a_${Date.now()}`, user_id: req.user.id, name, line1, line2, city, state, pincode, phone, is_default: !!isDefault };
    mockAddresses.push(newAddr);
    res.status(201).json(newAddr);
  } catch (err) { next(err); }
});

// ── PUT /api/users/addresses/:id ─────────────────────────────────────────────
router.put('/addresses/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, line1, line2, city, state, pincode, phone, isDefault } = req.body;

    if (supabase) {
      if (isDefault) await supabase.from('addresses').update({ is_default: false }).eq('user_id', req.user.id);
      const { data, error } = await supabase.from('addresses')
        .update({ name, line1, line2, city, state, pincode, phone, is_default: !!isDefault })
        .eq('id', id).eq('user_id', req.user.id).select().single();
      if (error) throw error;
      return res.json(data);
    }

    const addr = mockAddresses.find(a => a.id === id && a.user_id === req.user.id);
    if (!addr) return res.status(404).json({ message: 'Address not found.' });
    Object.assign(addr, { name, line1, line2, city, state, pincode, phone, is_default: !!isDefault });
    res.json(addr);
  } catch (err) { next(err); }
});

// ── PUT /api/users/addresses/:id/default ─────────────────────────────────────
router.put('/addresses/:id/default', auth, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (supabase) {
      await supabase.from('addresses').update({ is_default: false }).eq('user_id', req.user.id);
      const { data, error } = await supabase.from('addresses')
        .update({ is_default: true }).eq('id', id).eq('user_id', req.user.id).select().single();
      if (error) throw error;
      return res.json(data);
    }

    mockAddresses.forEach(a => { if (a.user_id === req.user.id) a.is_default = false; });
    const addr = mockAddresses.find(a => a.id === id);
    if (addr) addr.is_default = true;
    res.json(addr || { message: 'Set as default (mock).' });
  } catch (err) { next(err); }
});

// ── DELETE /api/users/addresses/:id ──────────────────────────────────────────
router.delete('/addresses/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (supabase) {
      const { error } = await supabase.from('addresses').delete().eq('id', id).eq('user_id', req.user.id);
      if (error) throw error;
      return res.json({ message: 'Address deleted.' });
    }

    const idx = mockAddresses.findIndex(a => a.id === id && a.user_id === req.user.id);
    if (idx !== -1) mockAddresses.splice(idx, 1);
    res.json({ message: 'Address deleted.' });
  } catch (err) { next(err); }
});

module.exports = router;
