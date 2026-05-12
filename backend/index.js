const express = require('express');
const cors = require('cors');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// ── Security Headers ──────────────────────────────────────────────────────────
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// ── CORS ──────────────────────────────────────────────────────────────────────
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:5176',
  'http://localhost:3000',
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) callback(null, true);
    else callback(new Error(`CORS: Origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-token'],
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Request Logger (dev only) ─────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    const ts = new Date().toTimeString().slice(0, 8);
    console.log(`[${ts}] ${req.method.padEnd(6)} ${req.originalUrl}`);
    next();
  });
}

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders',   require('./routes/orders'));
app.use('/api/users',    require('./routes/users'));
app.use('/api/admin',    require('./routes/admin'));
app.use('/api/upload',   require('./routes/upload'));
app.use('/api/pincode',  require('./routes/pincode'));
app.use('/api/contact',  require('./routes/contact'));
app.use('/api/coupons',  require('./routes/coupons'));

// ── Health Check ──────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: '🌸 Shree Shakti API — Woven in Heritage, Built in Code',
    version: '3.0.0',
    mode: process.env.SUPABASE_URL ? 'supabase' : 'mock',
    razorpay: process.env.RAZORPAY_KEY_ID ? 'enabled' : 'mock',
    timestamp: new Date().toISOString(),
    endpoints: {
      auth:     '/api/auth',
      products: '/api/products',
      orders:   '/api/orders',
      users:    '/api/users',
      upload:   '/api/upload',
      pincode:  '/api/pincode/:pin',
      contact:  '/api/contact',
    },
  });
});

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  const supabaseMode = process.env.SUPABASE_URL ? '🟢 Supabase' : '🟡 Mock DB';
  const razorpayMode = process.env.RAZORPAY_KEY_ID ? '🟢 Live' : '🟡 Mock';

  console.log(`\n🌸 Shree Shakti Backend v3.0`);
  console.log(`   Port     : ${PORT}`);
  console.log(`   Database : ${supabaseMode}`);
  console.log(`   Razorpay : ${razorpayMode}`);
  console.log(`   URL      : http://localhost:${PORT}`);
  console.log(`\n📋 Routes:`);
  console.log(`   GET  /api/products`);
  console.log(`   GET  /api/products/categories/all`);
  console.log(`   GET  /api/products/:id`);
  console.log(`   GET  /api/products/:id/reviews`);
  console.log(`   POST /api/products/:id/reviews`);
  console.log(`   GET  /api/products/:id/related`);
  console.log(`   POST /api/orders/create-razorpay-order`);
  console.log(`   POST /api/orders/verify-payment`);
  console.log(`   POST /api/orders/cod`);
  console.log(`   GET  /api/pincode/:pin`);
  console.log(`   POST /api/contact\n`);
});
