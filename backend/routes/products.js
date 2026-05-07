const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const supabase = require('../supabase');
const { products, categories } = require('../mockDb');

// ── GET /api/products ─────────────────────────────────────────────────────────
// Query params: ?category=Sarees&search=kurti&page=1&limit=12&sort=price_asc
router.get('/', async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 12, sort } = req.query;

    if (supabase) {
      let query = supabase.from('products').select('*', { count: 'exact' });

      if (category && category !== 'All') query = query.eq('category', category);
      if (search) query = query.ilike('name', `%${search}%`);

      if (sort === 'price_asc') query = query.order('price', { ascending: true });
      else if (sort === 'price_desc') query = query.order('price', { ascending: false });
      else query = query.order('created_at', { ascending: false });

      const from = (page - 1) * limit;
      query = query.range(from, from + limit - 1);

      const { data, error, count } = await query;
      if (error) throw error;

      return res.json({ products: data, total: count, page: Number(page), totalPages: Math.ceil(count / limit) });
    }

    // ── MOCK FALLBACK ──
    let result = [...products];
    if (category && category !== 'All') result = result.filter(p => p.category === category);
    if (search) result = result.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    if (sort === 'price_asc') result.sort((a, b) => a.price - b.price);
    if (sort === 'price_desc') result.sort((a, b) => b.price - a.price);

    const total = result.length;
    const start = (page - 1) * limit;
    result = result.slice(start, start + Number(limit));

    res.json({ products: result, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/products/categories ─────────────────────────────────────────────
router.get('/categories/all', async (req, res, next) => {
  try {
    if (supabase) {
      const { data, error } = await supabase.from('categories').select('*').order('name');
      if (error) throw error;
      return res.json(data);
    }
    res.json(categories);
  } catch (err) {
    next(err);
  }
});

// ── GET /api/products/:id ─────────────────────────────────────────────────────
router.get('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;

    if (supabase) {
      const { data, error } = await supabase.from('products').select('*').eq('id', id).single();
      if (error || !data) return res.status(404).json({ message: 'Product not found.' });
      return res.json(data);
    }

    const product = products.find(p => p.id === parseInt(id));
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json(product);
  } catch (err) {
    next(err);
  }
});

// ── POST /api/products ─────────────────────── ADMIN ONLY ──────────────────
router.post('/', auth, adminOnly, async (req, res, next) => {
  try {
    const { name, description, price, category, stock, image, sizes, colors } = req.body;
    if (!name || !price || !category) {
      return res.status(400).json({ message: 'name, price, and category are required.' });
    }

    if (supabase) {
      const { data, error } = await supabase
        .from('products')
        .insert([{ name, description, price, category, stock, image, sizes, colors }])
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    // MOCK
    const newProduct = { id: products.length + 1, name, description, price, category, stock: stock || 0, image, sizes, colors };
    products.push(newProduct);
    res.status(201).json(newProduct);
  } catch (err) {
    next(err);
  }
});

// ── PUT /api/products/:id ──────────────────── ADMIN ONLY ──────────────────
router.put('/:id', auth, adminOnly, async (req, res, next) => {
  try {
    const id = req.params.id;
    const updates = req.body;

    if (supabase) {
      const { data, error } = await supabase
        .from('products')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.json(data);
    }

    // MOCK
    const idx = products.findIndex(p => p.id === parseInt(id));
    if (idx === -1) return res.status(404).json({ message: 'Product not found.' });
    products[idx] = { ...products[idx], ...updates };
    res.json(products[idx]);
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/products/:id ───────────────── ADMIN ONLY ──────────────────
router.delete('/:id', auth, adminOnly, async (req, res, next) => {
  try {
    const id = req.params.id;

    if (supabase) {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      return res.json({ message: 'Product deleted successfully.' });
    }

    // MOCK
    const idx = products.findIndex(p => p.id === parseInt(id));
    if (idx === -1) return res.status(404).json({ message: 'Product not found.' });
    products.splice(idx, 1);
    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
