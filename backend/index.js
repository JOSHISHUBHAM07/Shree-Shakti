const express = require('express');
const cors = require('cors');

const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders',   require('./routes/orders'));
app.use('/api/users',    require('./routes/users'));
app.use('/api/admin',    require('./routes/admin'));
app.use('/api/upload',   require('./routes/upload'));

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: '✨ Shree Shakti API is running',
    version: '2.0.0',
    mode: process.env.SUPABASE_URL ? 'supabase' : 'mock',
    timestamp: new Date().toISOString(),
  });
});

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  const mode = process.env.SUPABASE_URL ? '🟢 Supabase' : '🟡 Mock DB';
  console.log(`\n🌸 Shree Shakti Backend`);
  console.log(`   Port    : ${PORT}`);
  console.log(`   Mode    : ${mode}`);
  console.log(`   Stripe  : ${process.env.STRIPE_SECRET_KEY ? '🟢 Enabled' : '🟡 Mock'}`);
  console.log(`   URL     : http://localhost:${PORT}\n`);
});
