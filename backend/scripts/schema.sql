-- ============================================================
-- Shree Shakti — FULL RESET + FRESH SCHEMA
-- ⚠️  THIS DROPS ALL EXISTING TABLES AND DATA
-- Run this in Supabase SQL Editor
-- ============================================================

-- ── STEP 1: Drop everything (CASCADE handles foreign keys) ─
DROP TABLE IF EXISTS contact_submissions  CASCADE;
DROP TABLE IF EXISTS reviews              CASCADE;
DROP TABLE IF EXISTS wishlist             CASCADE;
DROP TABLE IF EXISTS addresses            CASCADE;
DROP TABLE IF EXISTS orders               CASCADE;
DROP TABLE IF EXISTS products             CASCADE;
DROP TABLE IF EXISTS categories           CASCADE;
DROP TABLE IF EXISTS users                CASCADE;
DROP TABLE IF EXISTS coupons              CASCADE;

-- Drop old functions if exist
DROP FUNCTION IF EXISTS increment_review_helpful(UUID);


-- ── STEP 2: Create fresh tables ────────────────────────────

-- Users
CREATE TABLE users (
  id                 UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name               TEXT NOT NULL,
  email              TEXT UNIQUE NOT NULL,
  password           TEXT,
  role               TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','admin')),
  avatar             TEXT,
  phone              TEXT,
  gender             TEXT,
  dob                DATE,
  notification_prefs JSONB NOT NULL DEFAULT '{"orders":true,"offers":true,"wishlist":false,"newsletter":true}',
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Sync auth.users to public.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, name, email, avatar, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    new.raw_user_meta_data->>'avatar_url',
    COALESCE(new.raw_user_meta_data->>'role', 'customer')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Categories
CREATE TABLE categories (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  slug       TEXT NOT NULL,
  image      TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Products
CREATE TABLE products (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         TEXT NOT NULL,
  description  TEXT,
  price        NUMERIC NOT NULL,
  mrp          NUMERIC,
  category     TEXT NOT NULL,
  stock        INTEGER NOT NULL DEFAULT 0,
  image        TEXT,
  images       TEXT[],
  sizes        TEXT[],
  colors       TEXT[],
  fabric       TEXT,
  artisan      TEXT,
  region       TEXT,
  badge        TEXT,
  rating       NUMERIC NOT NULL DEFAULT 0,
  review_count INTEGER NOT NULL DEFAULT 0,
  details      JSONB,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Reviews
CREATE TABLE reviews (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
  rating     INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title      TEXT,
  body       TEXT NOT NULL,
  helpful    INTEGER NOT NULL DEFAULT 0,
  verified   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (product_id, user_id)
);

-- Helper function for helpful votes
CREATE OR REPLACE FUNCTION increment_review_helpful(review_id UUID)
RETURNS void AS $$
  UPDATE reviews SET helpful = helpful + 1 WHERE id = review_id;
$$ LANGUAGE SQL;

-- Wishlist
CREATE TABLE wishlist (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, product_id)
);

-- Addresses
CREATE TABLE addresses (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  line1      TEXT NOT NULL,
  line2      TEXT,
  city       TEXT NOT NULL,
  state      TEXT,
  pincode    TEXT NOT NULL,
  phone      TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Orders
CREATE TABLE orders (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES users(id),
  items               JSONB NOT NULL,
  shipping_address    JSONB,
  total               NUMERIC NOT NULL DEFAULT 0,
  total_amount        NUMERIC NOT NULL DEFAULT 0,
  status              TEXT NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending','processing','shipped','out_for_delivery','delivered','cancelled','returned')),
  payment_method      TEXT NOT NULL DEFAULT 'Razorpay',
  razorpay_order_id   TEXT,
  razorpay_payment_id TEXT,
  coupon_code         TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Contact Submissions
CREATE TABLE contact_submissions (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  subject    TEXT NOT NULL,
  message    TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Coupons
CREATE TABLE coupons (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code           TEXT UNIQUE NOT NULL,
  discount_type  TEXT NOT NULL CHECK (discount_type IN ('percent','flat')),
  discount_value NUMERIC NOT NULL,
  min_order      NUMERIC NOT NULL DEFAULT 0,
  max_uses       INTEGER NOT NULL DEFAULT 100,
  used_count     INTEGER NOT NULL DEFAULT 0,
  expires_at     TIMESTAMPTZ NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ── STEP 3: Seed categories ────────────────────────────────

INSERT INTO categories (name, slug) VALUES
  ('Sarees',       'sarees'),
  ('Lehengas',     'lehengas'),
  ('Handloom',     'handloom'),
  ('Festive Wear', 'festive-wear'),
  ('Bridal',       'bridal'),
  ('Kurtis',       'kurtis');


-- ── STEP 4: Seed sample products ──────────────────────────

INSERT INTO products (name, description, price, mrp, category, stock, image, images, sizes, colors, fabric, artisan, region, badge, rating, review_count, details)
VALUES
(
  'Royal Maroon Banarasi Saree',
  'An exquisite Banarasi silk saree in deep maroon, handwoven by master weavers from Varanasi. The antique gold zari border captures centuries of artistry in every thread.',
  18500, 24000, 'Sarees', 8,
  '/assets/product_saree_royal.png',
  ARRAY['/assets/product_saree_royal.png', '/assets/hero_main.png'],
  ARRAY['Standard', 'Custom Blouse'],
  ARRAY['#6B1A1A', '#2A0808', '#C9A84C'],
  'Pure Silk', 'Savitaben Patel', 'Jamnagar, Gujarat', 'bestseller', 4.8, 127,
  '{"Fabric Details":"Pure Banarasi silk with natural dyes, antique gold zari border. Weight: 650g.","Artisan Story":"Woven by Savitaben Patel, third-generation Bandhani artisan with 32 years of expertise.","Cultural Heritage":"Drawing from 400-year-old Gujarati textile traditions.","Care Instructions":"Dry clean only. Store in muslin cloth. Avoid direct sunlight."}'
),
(
  'Crimson Bridal Lehenga',
  'A magnificent bridal lehenga in crimson red with heavy Zardozi embroidery. Crafted for the modern bride who values heritage and grandeur on her most special day.',
  34999, 45000, 'Lehengas', 3,
  '/assets/product_lehenga_bridal.png',
  ARRAY['/assets/product_lehenga_bridal.png', '/assets/collection_bridal.png'],
  ARRAY['Custom Fit'],
  ARRAY['#DC143C', '#6B1A1A', '#C9A84C'],
  'Velvet', 'Ruxmaniben Vora', 'Surat, Gujarat', 'limited', 5.0, 48,
  '{"Fabric Details":"Premium red velvet with hand-embroidered Zardozi work. Includes matching dupatta and blouse.","Artisan Story":"Ruxmaniben Vora, 28-year master of Zardozi embroidery from Surat.","Care Instructions":"Dry clean only. Keep away from moisture."}'
),
(
  'Terracotta Handloom Saree',
  'A beautiful terracotta handloom saree with traditional Patan Patola-inspired patterns. Made on pit looms by artisan families in Patan, Gujarat.',
  8900, 11000, 'Handloom', 20,
  '/assets/product_handloom_saree.png',
  ARRAY['/assets/product_handloom_saree.png', '/assets/artisan_handloom.png'],
  ARRAY['Standard'],
  ARRAY['#C07340', '#8B3A2A', '#F5DEB3'],
  'Cotton', 'Meenaben Desai', 'Patan, Gujarat', 'new', 4.6, 89,
  '{"Fabric Details":"Handwoven pure cotton with natural terracotta dyes.","Artisan Story":"Meenaben Desai has been weaving for 40 years on traditional pit looms.","Care Instructions":"Hand wash in cold water with mild detergent. Dry in shade."}'
),
(
  'Festive Teal Anarkali Suit',
  'A floor-length Anarkali in jewel teal, adorned with mirror work and thread embroidery. Perfect for Navratri, Diwali, and festive evenings.',
  12500, 16000, 'Festive Wear', 25,
  '/assets/product_festive_suit.png',
  ARRAY['/assets/product_festive_suit.png', '/assets/collection_navratri.png'],
  ARRAY['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  ARRAY['#008080', '#006666', '#C9A84C'],
  'Georgette', 'Craftswomen Collective', 'Bhuj, Gujarat', 'new', 4.7, 203,
  '{"Fabric Details":"Premium georgette with dense mirror embroidery. Comes with matching palazzo and dupatta.","Artisan Story":"Made by a collective of 15 craftswomen in Bhuj specializing in Kutchi mirror work.","Care Instructions":"Dry clean recommended."}'
),
(
  'Navratri Chaniya Choli Set',
  'A vibrant Chaniya Choli set in traditional Navratri colors with hand-embroidered gota patti work. Designed for 9 nights of celebration.',
  9800, 13000, 'Festive Wear', 40,
  '/assets/collection_navratri.png',
  ARRAY['/assets/collection_navratri.png'],
  ARRAY['S', 'M', 'L', 'XL', 'Free Size'],
  ARRAY['#FF6B35', '#E84393', '#FFD700', '#FF1493'],
  'Cotton', 'Rajiben Arts', 'Rajkot, Gujarat', 'bestseller', 4.5, 312,
  NULL
),
(
  'Ivory Bridal Saree',
  'An ethereal ivory bridal saree with gold Zardozi floral embroidery. A choice for the bride who prefers understated luxury.',
  28000, 35000, 'Bridal', 5,
  '/assets/collection_bridal.png',
  ARRAY['/assets/collection_bridal.png'],
  ARRAY['Standard', 'Custom Blouse'],
  ARRAY['#F5EFE6', '#C9A84C', '#F0E6D3'],
  'Pure Silk', 'Savitaben Patel', 'Jamnagar, Gujarat', 'limited', 4.9, 62,
  '{"Fabric Details":"Pure silk with Zardozi floral embroidery.","Care Instructions":"Dry clean only."}'
),
(
  'Bandhani Block Print Kurta',
  'A breezily elegant Bandhani-print cotton kurta in indigo and white. Pairs perfectly with palazzo pants.',
  4500, 6000, 'Kurtis', 50,
  '/assets/cultural_bandhani.png',
  ARRAY['/assets/cultural_bandhani.png'],
  ARRAY['XS', 'S', 'M', 'L', 'XL'],
  ARRAY['#1B2A4A', '#FFFFFF', '#E8DDD0'],
  'Cotton', 'Artisan Collective', 'Ahmedabad, Gujarat', 'bestseller', 4.4, 445,
  NULL
),
(
  'Emerald Handloom Silk Dupatta',
  'A handwoven emerald green silk dupatta with delicate gold thread work along the border.',
  3200, 4500, 'Handloom', 18,
  '/assets/artisan_handloom.png',
  ARRAY['/assets/artisan_handloom.png'],
  ARRAY['Standard'],
  ARRAY['#2D6A4F', '#C9A84C'],
  'Pure Silk', 'Meenaben Desai', 'Patan, Gujarat', NULL, 4.7, 78,
  NULL
);


-- ── STEP 5: Row Level Security ─────────────────────────────

ALTER TABLE users                ENABLE ROW LEVEL SECURITY;
ALTER TABLE products             ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews              ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist             ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses            ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders               ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons              ENABLE ROW LEVEL SECURITY;

-- Products: everyone can read
CREATE POLICY "products_select_all" ON products
  FOR SELECT USING (true);

-- Products: service role can do everything (for backend API)
CREATE POLICY "products_service_all" ON products
  FOR ALL USING (true) WITH CHECK (true);

-- Reviews: everyone can read
CREATE POLICY "reviews_select_all" ON reviews
  FOR SELECT USING (true);

-- Reviews: authenticated users can insert their own
CREATE POLICY "reviews_insert_own" ON reviews
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Wishlist: users manage their own
CREATE POLICY "wishlist_own_all" ON wishlist
  FOR ALL USING (user_id = auth.uid());

-- Addresses: users manage their own
CREATE POLICY "addresses_own_all" ON addresses
  FOR ALL USING (user_id = auth.uid());

-- Orders: users manage their own
CREATE POLICY "orders_own_all" ON orders
  FOR ALL USING (user_id = auth.uid());

-- Contact: anyone can insert
CREATE POLICY "contact_insert_all" ON contact_submissions
  FOR INSERT WITH CHECK (true);

-- Users: users can read/update their own record
CREATE POLICY "users_own_select" ON users
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "users_own_update" ON users
  FOR UPDATE USING (id = auth.uid());


-- ── Done ───────────────────────────────────────────────────
SELECT 'Schema created successfully! Tables: users, categories, products, reviews, wishlist, addresses, orders, contact_submissions' AS status;
