const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const supabase = require('../supabase');
const { products, categories, mockReviews } = require('../mockDb');

// ── GET /api/products ─────────────────────────────────────────────────────────
// Query: ?category=Sarees&search=kurti&page=1&limit=12&sort=price_asc&priceMin=0&priceMax=50000
router.get('/', async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 12, sort, priceMin, priceMax } = req.query;
    const pageNum = Number(page);
    const limitNum = Number(limit);

    if (supabase) {
      let query = supabase.from('products').select('*', { count: 'exact' });

      if (category && category !== 'All') query = query.eq('category', category);
      if (search) query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
      if (priceMin) query = query.gte('price', Number(priceMin));
      if (priceMax) query = query.lte('price', Number(priceMax));

      switch (sort) {
        case 'price_asc':    query = query.order('price', { ascending: true }); break;
        case 'price_desc':   query = query.order('price', { ascending: false }); break;
        case 'rating':       query = query.order('rating', { ascending: false }); break;
        case 'popular':      query = query.order('review_count', { ascending: false }); break;
        default:             query = query.order('created_at', { ascending: false });
      }

      const from = (pageNum - 1) * limitNum;
      query = query.range(from, from + limitNum - 1);

      const { data, error, count } = await query;
      if (error) throw error;

      return res.json({
        products: data,
        total: count,
        page: pageNum,
        totalPages: Math.ceil(count / limitNum),
        pagination: { total: count, page: pageNum, totalPages: Math.ceil(count / limitNum) },
      });
    }

    // ── MOCK FALLBACK ──────────────────────────────────────────────────────────
    let result = [...products];
    if (category && category !== 'All') result = result.filter(p => p.category === category);
    if (search) result = result.filter(p =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(search.toLowerCase())
    );
    if (priceMin) result = result.filter(p => p.price >= Number(priceMin));
    if (priceMax) result = result.filter(p => p.price <= Number(priceMax));

    switch (sort) {
      case 'price_asc':  result.sort((a, b) => a.price - b.price); break;
      case 'price_desc': result.sort((a, b) => b.price - a.price); break;
      case 'rating':     result.sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
      case 'popular':    result.sort((a, b) => (b.review_count || 0) - (a.review_count || 0)); break;
    }

    const total = result.length;
    const start = (pageNum - 1) * limitNum;
    const paged = result.slice(start, start + limitNum);

    res.json({
      products: paged,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      pagination: { total, page: pageNum, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (err) { next(err); }
});

// ── GET /api/products/categories/all ─────────────────────────────────────────
router.get('/categories/all', async (req, res, next) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('categories')
        .select('name')
        .order('name');
      if (error) throw error;
      const names = (data || []).map(c => c.name).filter(Boolean);
      return res.json(['All', ...names]);
    }
    res.json(categories);
  } catch (err) { next(err); }
});

// ── GET /api/products/:id/reviews ─────────────────────────────────────────────
router.get('/:id/reviews', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { filter } = req.query;

    if (supabase) {
      // Try with user join, fall back to simple select if FK not set up
      let query = supabase.from('reviews').select('*').eq('product_id', id).order('created_at', { ascending: false });
      if (filter && filter !== 'all') query = query.eq('rating', Number(filter));
      const { data, error } = await query;
      if (error) throw error;
      return res.json(data || []);
    }

    let reviews = mockReviews.filter(r => r.product_id === id);
    if (filter && filter !== 'all') reviews = reviews.filter(r => r.rating === Number(filter));
    res.json(reviews);
  } catch (err) { next(err); }
});

// ── POST /api/products/:id/reviews ────────────────────────────────────────────
router.post('/:id/reviews', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rating, title, body } = req.body;

    if (!rating || rating < 1 || rating > 5) return res.status(400).json({ message: 'Rating must be 1-5.' });
    if (!body || body.trim().length < 10) return res.status(400).json({ message: 'Review must be at least 10 characters.' });

    if (supabase) {
      // Check if already reviewed
      const { data: existing } = await supabase.from('reviews').select('id').eq('product_id', id).eq('user_id', req.user.id).single();
      if (existing) return res.status(409).json({ message: 'You have already reviewed this product.' });

      const { data, error } = await supabase.from('reviews')
        .insert([{ product_id: id, user_id: req.user.id, rating, title, body, verified: true }])
        .select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    // MOCK
    const newReview = { id: `r_${Date.now()}`, product_id: id, user_id: req.user.id, user_name: req.user.name || 'Customer', rating, title, body, helpful: 0, verified: true, created_at: new Date().toISOString() };
    mockReviews.push(newReview);
    res.status(201).json(newReview);
  } catch (err) { next(err); }
});

// ── POST /api/products/:id/reviews/:reviewId/helpful ─────────────────────────
router.post('/:id/reviews/:reviewId/helpful', auth, async (req, res, next) => {
  try {
    const { reviewId } = req.params;

    if (supabase) {
      await supabase.rpc('increment_review_helpful', { review_id: reviewId });
      return res.json({ message: 'Marked as helpful.' });
    }

    const review = mockReviews.find(r => r.id === reviewId);
    if (review) review.helpful = (review.helpful || 0) + 1;
    res.json({ message: 'Marked as helpful.' });
  } catch (err) { next(err); }
});

// ── GET /api/products/:id/related ─────────────────────────────────────────────
router.get('/:id/related', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { limit = 6 } = req.query;

    if (supabase) {
      const { data: current } = await supabase.from('products').select('category').eq('id', id).single();
      if (!current) return res.json([]);

      const { data, error } = await supabase.from('products')
        .select('*').eq('category', current.category).neq('id', id).limit(Number(limit));
      if (error) throw error;
      return res.json(data);
    }

    // MOCK
    const current = products.find(p => p.id === id);
    if (!current) return res.json([]);
    const related = products.filter(p => p.id !== id && p.category === current.category).slice(0, Number(limit));
    res.json(related);
  } catch (err) { next(err); }
});

// ── GET /api/products/:id ─────────────────────────────────────────────────────
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    if (supabase) {
      const { data, error } = await supabase.from('products').select('*').eq('id', id).single();
      if (error || !data) return res.status(404).json({ message: 'Product not found.' });
      return res.json(data);
    }

    const product = products.find(p => p.id === id || p.id === parseInt(id));
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json(product);
  } catch (err) { next(err); }
});

// ── POST /api/products ──────────────────────────────────── ADMIN ONLY ─────
router.post('/', auth, adminOnly, async (req, res, next) => {
  try {
    const { name, description, price, mrp, category, stock, image, images, sizes, colors, fabric, artisan, region } = req.body;
    if (!name || !price || !category) return res.status(400).json({ message: 'name, price, and category are required.' });

    if (supabase) {
      const { data, error } = await supabase.from('products')
        .insert([{ name, description, price, mrp, category, stock: stock || 0, image, images, sizes, colors, fabric, artisan, region }])
        .select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    const newProduct = { id: `p_${Date.now()}`, name, description, price, mrp, category, stock: stock || 0, image, images, sizes, colors, fabric };
    products.push(newProduct);
    res.status(201).json(newProduct);
  } catch (err) { next(err); }
});

// ── PUT /api/products/:id ───────────────────────────────── ADMIN ONLY ─────
router.put('/:id', auth, adminOnly, async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (supabase) {
      const { data, error } = await supabase.from('products')
        .update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().single();
      if (error) throw error;
      return res.json(data);
    }

    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) return res.status(404).json({ message: 'Product not found.' });
    products[idx] = { ...products[idx], ...updates };
    res.json(products[idx]);
  } catch (err) { next(err); }
});

// ── DELETE /api/products/:id ────────────────────────────── ADMIN ONLY ─────
router.delete('/:id', auth, adminOnly, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (supabase) {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      return res.json({ message: 'Product deleted.' });
    }

    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) return res.status(404).json({ message: 'Product not found.' });
    products.splice(idx, 1);
    res.json({ message: 'Product deleted.' });
  } catch (err) { next(err); }
});

module.exports = router;
