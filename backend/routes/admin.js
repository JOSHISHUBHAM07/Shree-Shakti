const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const supabase = require('../supabase');
const { products, mockUsers } = require('../mockDb');

// All admin routes are protected by both auth and adminOnly
router.use(auth, adminOnly);

// ── GET /api/admin/analytics ──────────────────────────────────────────────────
router.get('/analytics', async (req, res, next) => {
  try {
    if (supabase) {
      const [usersRes, productsRes, ordersRes] = await Promise.all([
        supabase.from('users').select('id', { count: 'exact', head: true }),
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('orders').select('total_amount, status, created_at'),
      ]);

      const orders = ordersRes.data || [];
      const totalRevenue = orders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
      const totalOrders = orders.length;
      const pendingOrders = orders.filter(o => o.status === 'processing').length;

      const salesByCategory = await supabase
        .from('orders')
        .select('items');

      return res.json({
        totalUsers: usersRes.count,
        totalProducts: productsRes.count,
        totalOrders,
        totalRevenue,
        pendingOrders,
      });
    }

    // MOCK
    res.json({
      totalUsers: mockUsers.length,
      totalProducts: products.length,
      totalOrders: 342,
      totalRevenue: 514920,
      pendingOrders: 21,
    });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/admin/users ──────────────────────────────────────────────────────
router.get('/users', async (req, res, next) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('users')
        .select('id, name, email, role, created_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return res.json(data);
    }

    res.json(mockUsers.map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role })));
  } catch (err) {
    next(err);
  }
});

// ── PUT /api/admin/users/:id/role ─────────────────────────────────────────────
router.put('/users/:id/role', async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['customer', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role.' });
    }

    if (supabase) {
      const { data, error } = await supabase
        .from('users')
        .update({ role })
        .eq('id', req.params.id)
        .select('id, name, email, role')
        .single();
      if (error) throw error;
      return res.json(data);
    }

    res.json({ id: req.params.id, role });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
