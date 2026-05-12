const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const supabase = require('../supabase');
const { products, mockOrders } = require('../mockDb');

// ── Razorpay setup ─────────────────────────────────────────────────────────────
let razorpay = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  const Razorpay = require('razorpay');
  razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
}

// ── Helper: verify cart total from backend prices (anti-tampering) ─────────────
const calculateTotal = async (items) => {
  let total = 0;
  for (const item of items) {
    if (supabase) {
      const { data: product } = await supabase.from('products').select('price').eq('id', item.id).single();
      if (product) total += product.price * (item.quantity || 1);
    } else {
      const product = products.find(p => p.id === item.id || p.id === item.productId);
      if (product) total += product.price * (item.quantity || 1);
    }
  }
  return total;
};

// ── POST /api/orders/create-razorpay-order ────────────────────────────────────
router.post('/create-razorpay-order', auth, async (req, res, next) => {
  try {
    const { items } = req.body;
    if (!items || !items.length) return res.status(400).json({ message: 'No items in cart.' });

    const totalAmount = await calculateTotal(items);

    if (razorpay) {
      const razorpayOrder = await razorpay.orders.create({
        amount: Math.round(totalAmount * 100), // paise
        currency: 'INR',
        receipt: `rcpt_${Date.now()}`,
        notes: { userId: req.user.id },
      });
      return res.json({
        razorpayOrderId: razorpayOrder.id,
        amount: Math.round(totalAmount * 100),
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID,
        totalAmount,
      });
    }

    // ── MOCK ──
    res.json({
      razorpayOrderId: `order_mock_${Date.now()}`,
      amount: Math.round(totalAmount * 100),
      currency: 'INR',
      keyId: 'rzp_test_mock',
      totalAmount,
    });
  } catch (err) { next(err); }
});

// ── POST /api/orders/verify-payment ──────────────────────────────────────────
router.post('/verify-payment', auth, async (req, res, next) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, items, shippingAddress, couponCode } = req.body;

    // Verify signature in production
    if (razorpay && razorpaySignature && !razorpaySignature.startsWith('mock_')) {
      const body = `${razorpayOrderId}|${razorpayPaymentId}`;
      const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');
      if (expected !== razorpaySignature) {
        return res.status(400).json({ message: 'Payment verification failed. Invalid signature.' });
      }
    }

    const totalAmount = await calculateTotal(items);

    const orderData = {
      user_id: req.user.id,
      items,
      shipping_address: shippingAddress,
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      total: totalAmount,
      total_amount: totalAmount,
      status: 'processing',
      payment_method: 'Razorpay',
      coupon_code: couponCode || null,
    };

    if (supabase) {
      const { data: order, error } = await supabase.from('orders').insert([orderData]).select().single();
      if (error) throw error;
      return res.status(201).json({ success: true, order: normalizeOrder(order) });
    }

    // MOCK
    const mockOrder = {
      id: `SS-${Date.now()}`,
      ...orderData,
      created_at: new Date().toISOString(),
    };
    mockOrders.push(mockOrder);
    res.status(201).json({ success: true, order: normalizeOrder(mockOrder) });
  } catch (err) { next(err); }
});

// ── POST /api/orders/cod ──────────────────────────────────────────────────────
// Cash on Delivery — no payment gateway needed
router.post('/cod', auth, async (req, res, next) => {
  try {
    const { items, shippingAddress, couponCode } = req.body;
    if (!items || !items.length) return res.status(400).json({ message: 'No items in cart.' });
    if (!shippingAddress) return res.status(400).json({ message: 'Shipping address is required.' });

    const totalAmount = await calculateTotal(items);

    const orderData = {
      user_id: req.user.id,
      items,
      shipping_address: shippingAddress,
      total: totalAmount,
      total_amount: totalAmount,
      status: 'pending',
      payment_method: 'COD',
      coupon_code: couponCode || null,
    };

    if (supabase) {
      const { data: order, error } = await supabase.from('orders').insert([orderData]).select().single();
      if (error) throw error;
      return res.status(201).json({ success: true, order: normalizeOrder(order) });
    }

    const mockOrder = { id: `SS-${Date.now()}`, ...orderData, created_at: new Date().toISOString() };
    mockOrders.push(mockOrder);
    res.status(201).json({ success: true, order: normalizeOrder(mockOrder) });
  } catch (err) { next(err); }
});

// ── GET /api/orders/my ─────────────────────────────────────────────────────────
router.get('/my', auth, async (req, res, next) => {
  try {
    if (supabase) {
      const { data, error } = await supabase.from('orders')
        .select('*').eq('user_id', req.user.id).order('created_at', { ascending: false });
      if (error) throw error;
      return res.json(data.map(normalizeOrder));
    }
    res.json(mockOrders.filter(o => o.user_id === req.user.id).map(normalizeOrder));
  } catch (err) { next(err); }
});

// ── GET /api/orders/:id ───────────────────────────────────────────────────────
router.get('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (supabase) {
      const { data, error } = await supabase.from('orders').select('*').eq('id', id).single();
      if (error || !data) return res.status(404).json({ message: 'Order not found.' });
      if (data.user_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized.' });
      return res.json(normalizeOrder(data));
    }

    const order = mockOrders.find(o => o.id === id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    if (order.user_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized.' });
    res.json(normalizeOrder(order));
  } catch (err) { next(err); }
});

// ── GET /api/orders ──────────────────────────────────────── ADMIN ────────────
router.get('/', auth, adminOnly, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    if (supabase) {
      let query = supabase.from('orders').select('*, users(name, email)', { count: 'exact' }).order('created_at', { ascending: false });
      if (status) query = query.eq('status', status);
      const from = (page - 1) * limit;
      query = query.range(from, from + limit - 1);
      const { data, error, count } = await query;
      if (error) throw error;
      return res.json({ orders: data.map(normalizeOrder), total: count, page: Number(page), totalPages: Math.ceil(count / limit) });
    }

    let result = [...mockOrders];
    if (status) result = result.filter(o => o.status === status);
    res.json({ orders: result.map(normalizeOrder), total: result.length, page: 1, totalPages: 1 });
  } catch (err) { next(err); }
});

// ── PUT /api/orders/:id/status ───────────────────────────── ADMIN ────────────
router.put('/:id/status', auth, adminOnly, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const VALID = ['pending', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned'];
    if (!VALID.includes(status)) return res.status(400).json({ message: `Invalid status. Valid values: ${VALID.join(', ')}` });

    if (supabase) {
      const { data, error } = await supabase.from('orders')
        .update({ status, updated_at: new Date().toISOString() }).eq('id', id).select().single();
      if (error) throw error;
      return res.json(normalizeOrder(data));
    }

    const order = mockOrders.find(o => o.id === id);
    if (order) order.status = status;
    res.json(normalizeOrder(order || { id, status }));
  } catch (err) { next(err); }
});

// ── PUT /api/orders/:id/cancel ────────────────────────────────────────────────
router.put('/:id/cancel', auth, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (supabase) {
      const { data: order } = await supabase.from('orders').select('*').eq('id', id).single();
      if (!order) return res.status(404).json({ message: 'Order not found.' });
      if (order.user_id !== req.user.id) return res.status(403).json({ message: 'Unauthorized.' });
      if (['delivered', 'shipped'].includes(order.status)) return res.status(400).json({ message: 'Cannot cancel order that has been shipped or delivered.' });

      const { data, error } = await supabase.from('orders').update({ status: 'cancelled', updated_at: new Date().toISOString() }).eq('id', id).select().single();
      if (error) throw error;
      return res.json(normalizeOrder(data));
    }

    const order = mockOrders.find(o => o.id === id && o.user_id === req.user.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    order.status = 'cancelled';
    res.json(normalizeOrder(order));
  } catch (err) { next(err); }
});

// ── Helper: normalize order shape for frontend ────────────────────────────────
function normalizeOrder(order) {
  if (!order) return null;
  return {
    ...order,
    // Ensure consistent field naming
    total: order.total || order.total_amount || 0,
    total_amount: order.total || order.total_amount || 0,
    shippingAddress: order.shippingAddress || order.shipping_address,
    shipping_address: order.shipping_address || order.shippingAddress,
    id: order.id,
    status: order.status || 'pending',
    created_at: order.created_at || order.createdAt,
  };
}

module.exports = router;
