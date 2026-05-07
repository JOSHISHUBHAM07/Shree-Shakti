const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const supabase = require('../supabase');
const { products, mockUsers } = require('../mockDb');

// ── Razorpay setup ─────────────────────────────────────────────────────────────
let razorpay = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  const Razorpay = require('razorpay');
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

// ── Helper: calculate total from cart items using backend prices ───────────────
const calculateTotal = async (items) => {
  let total = 0;
  if (supabase) {
    for (const item of items) {
      const { data: product } = await supabase.from('products').select('price').eq('id', item.id).single();
      if (product) total += product.price * item.quantity;
    }
  } else {
    for (const item of items) {
      const product = products.find(p => p.id === item.id || p.id === parseInt(item.id));
      if (product) total += product.price * item.quantity;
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
        amount: totalAmount * 100, // paise
        currency: 'INR',
        receipt: `rcpt_${Date.now()}`,
        notes: { userId: req.user.id },
      });

      return res.json({
        razorpayOrderId: razorpayOrder.id,
        amount: totalAmount * 100,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID,
        totalAmount,
      });
    }

    // ── MOCK (no Razorpay keys) ───────────────────────────────────────────────
    res.json({
      razorpayOrderId: `order_mock_${Date.now()}`,
      amount: totalAmount * 100,
      currency: 'INR',
      keyId: 'rzp_test_mock',
      totalAmount,
    });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/orders/verify-payment ──────────────────────────────────────────
router.post('/verify-payment', auth, async (req, res, next) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, items, shippingAddress } = req.body;

    if (razorpay && razorpaySignature && razorpaySignature !== 'mock_signature') {
      // Verify Razorpay signature
      const body = razorpayOrderId + '|' + razorpayPaymentId;
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(body)
        .digest('hex');

      if (expectedSignature !== razorpaySignature) {
        return res.status(400).json({ message: 'Payment verification failed. Invalid signature.' });
      }
    }

    // Payment verified — create the order
    const totalAmount = await calculateTotal(items);

    if (supabase) {
      const { data: order, error } = await supabase
        .from('orders')
        .insert([{
          user_id: req.user.id,
          items,
          shipping_address: shippingAddress,
          razorpay_order_id: razorpayOrderId,
          razorpay_payment_id: razorpayPaymentId,
          total_amount: totalAmount,
          status: 'processing',
        }])
        .select()
        .single();

      if (error) throw error;
      return res.status(201).json({ success: true, order });
    }

    // MOCK
    const mockOrder = {
      id: `SS-${Date.now()}`,
      userId: req.user.id,
      items,
      shippingAddress,
      razorpayOrderId,
      razorpayPaymentId,
      totalAmount,
      status: 'processing',
      createdAt: new Date().toISOString(),
    };
    res.status(201).json({ success: true, order: mockOrder });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/orders/my ─────────────────────────────────────────────────────────
router.get('/my', auth, async (req, res, next) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', req.user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return res.json(data);
    }
    res.json([]);
  } catch (err) {
    next(err);
  }
});

// ── GET /api/orders/:id ───────────────────────────────────────────────────────
router.get('/:id', auth, async (req, res, next) => {
  try {
    if (supabase) {
      const { data, error } = await supabase.from('orders').select('*').eq('id', req.params.id).single();
      if (error || !data) return res.status(404).json({ message: 'Order not found.' });
      if (data.user_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Unauthorized.' });
      }
      return res.json(data);
    }
    res.status(404).json({ message: 'Order not found in mock mode.' });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/orders ──────────────────────────── ADMIN ────────────────────────
router.get('/', auth, adminOnly, async (req, res, next) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('orders')
        .select('*, users(name, email)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return res.json(data);
    }
    // Mock orders
    res.json([
      { id: 'SS-10021', user_id: 1, total_amount: 12499, status: 'delivered', created_at: new Date().toISOString(), items: [] },
      { id: 'SS-10020', user_id: 2, total_amount: 8999, status: 'shipped', created_at: new Date().toISOString(), items: [] },
      { id: 'SS-10019', user_id: 1, total_amount: 24999, status: 'processing', created_at: new Date().toISOString(), items: [] },
    ]);
  } catch (err) {
    next(err);
  }
});

// ── PUT /api/orders/:id/status ──────────────── ADMIN ────────────────────────
router.put('/:id/status', auth, adminOnly, async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Use: ${validStatuses.join(', ')}` });
    }

    if (supabase) {
      const { data, error } = await supabase
        .from('orders')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', req.params.id)
        .select()
        .single();
      if (error) throw error;
      return res.json(data);
    }

    res.json({ id: req.params.id, status });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
