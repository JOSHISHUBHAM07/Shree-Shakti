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

      // If users table has no rows, try auth admin count
      let totalUsers = usersRes.count || 0;
      if (!totalUsers) {
        try {
          const { data: authUsers } = await supabase.auth.admin.listUsers({ perPage: 1 });
          totalUsers = authUsers?.total || 0;
        } catch (_) {}
      }

      return res.json({
        totalUsers,
        totalProducts: productsRes.count || 0,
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

// ── GET /api/admin/analytics/revenue-chart ────────────────────────────────────
router.get('/analytics/revenue-chart', async (req, res, next) => {
  try {
    if (supabase) {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data, error } = await supabase
        .from('orders')
        .select('total_amount, created_at')
        .gte('created_at', thirtyDaysAgo.toISOString())
        .order('created_at', { ascending: true });

      if (error) throw error;

      const grouped = {};
      (data || []).forEach(order => {
        const date = new Date(order.created_at).toISOString().split('T')[0];
        if (!grouped[date]) grouped[date] = 0;
        grouped[date] += (order.total_amount || 0);
      });

      const chartData = [];
      for (let i = 29; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        chartData.push({ date: dateStr, revenue: grouped[dateStr] || 0 });
      }

      return res.json(chartData);
    }

    // MOCK
    const mockChart = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      mockChart.push({ date: d.toISOString().split('T')[0], revenue: Math.floor(Math.random() * 50000) });
    }
    res.json(mockChart);
  } catch (err) {
    next(err);
  }
});

// ── GET /api/admin/orders ─────────────────────────────────────────────────────
router.get('/orders', async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    if (supabase) {
      let query = supabase.from('orders')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false });
      if (status) query = query.eq('status', status);

      const from = (page - 1) * limit;
      query = query.range(from, from + parseInt(limit) - 1);

      const { data, error, count } = await query;
      if (error) throw error;

      return res.json({
        orders: data || [],
        total: count || 0,
        page: Number(page),
        totalPages: Math.ceil((count || 0) / limit),
      });
    }

    res.json({ orders: [], total: 0, page: 1, totalPages: 1 });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/admin/users ──────────────────────────────────────────────────────
// Primary: users table (has role info). Fallback: auth.admin.listUsers()
router.get('/users', async (req, res, next) => {
  try {
    if (supabase) {
      // First try users table (has role + profile info)
      const { data: tableUsers, error: tableError } = await supabase
        .from('users')
        .select('id, name, email, role, created_at')
        .order('created_at', { ascending: false });

      if (!tableError && tableUsers && tableUsers.length > 0) {
        return res.json(tableUsers);
      }

      // Fallback: list from Supabase Auth (returns all auth users even if table is empty)
      try {
        const { data: authData, error: authError } = await supabase.auth.admin.listUsers({
          page: 1,
          perPage: 200,
        });

        if (authError) throw authError;

        const authUsers = (authData?.users || []).map(u => ({
          id: u.id,
          name: u.user_metadata?.full_name || u.user_metadata?.name || u.email?.split('@')[0] || 'User',
          email: u.email,
          role: u.app_metadata?.role || 'customer',
          created_at: u.created_at,
        }));

        // Also upsert these into users table so future calls use the table
        if (authUsers.length > 0) {
          await supabase.from('users').upsert(
            authUsers.map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role })),
            { onConflict: 'id', ignoreDuplicates: false }
          );
        }

        return res.json(authUsers);
      } catch (authFallbackErr) {
        console.error('auth.admin.listUsers failed:', authFallbackErr.message);
        return res.json([]);
      }
    }

    // MOCK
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
      return res.status(400).json({ message: 'Invalid role. Must be "customer" or "admin".' });
    }

    if (supabase) {
      // Update in users table
      const { data, error } = await supabase
        .from('users')
        .update({ role })
        .eq('id', req.params.id)
        .select('id, name, email, role')
        .single();

      if (error) {
        // If user not in table, upsert first
        const { data: authUser } = await supabase.auth.admin.getUserById(req.params.id);
        if (authUser?.user) {
          await supabase.from('users').upsert({
            id: authUser.user.id,
            name: authUser.user.user_metadata?.full_name || authUser.user.email?.split('@')[0] || 'User',
            email: authUser.user.email,
            role,
          }, { onConflict: 'id' });
          return res.json({ id: req.params.id, role });
        }
        throw error;
      }

      return res.json(data);
    }

    res.json({ id: req.params.id, role });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
