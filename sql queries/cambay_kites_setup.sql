-- ==============================================================================
-- KHAMBHATI KITES — COMPLETE SUPABASE DATABASE SETUP SCRIPT
-- ==============================================================================
-- Run this script in the SQL Editor of your NEW Supabase project for Khambhati Kites.
-- It sets up all tables, constraints, indexes, RLS policies, and seed categories.
-- ==============================================================================

-- 1. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.categories (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  image_url text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  available boolean NOT NULL DEFAULT true,
  home boolean DEFAULT false,
  CONSTRAINT categories_pkey PRIMARY KEY (id)
);

-- 2. PRODUCTS TABLE (with Kite-specific fields)
CREATE TABLE IF NOT EXISTS public.products (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  title text NOT NULL,
  slug text UNIQUE,
  description text,
  price numeric NOT NULL,
  old_price numeric,
  image_url text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  category_id bigint,
  available boolean NOT NULL DEFAULT true,
  bestseller boolean NOT NULL DEFAULT false,
  kite_size text,                 -- e.g. "Addhi (18x18)", "Pauni (22x22)", "Bana (26x26)"
  kite_type text,                 -- e.g. "Traditional", "Fighter", "Designer", "Fancy"
  manja_cord text,                -- e.g. "6-Cord", "9-Cord", "12-Cord", "16-Cord"
  is_combo boolean DEFAULT false, -- True for complete festival packs
  min_wholesale_qty integer,      -- Minimum quantity for wholesale discount
  CONSTRAINT products_pkey PRIMARY KEY (id),
  CONSTRAINT products_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL
);

-- 3. PRODUCT IMAGES TABLE
CREATE TABLE IF NOT EXISTS public.product_images (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  product_id bigint NOT NULL,
  image_url text NOT NULL,
  sort_order integer DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT product_images_pkey PRIMARY KEY (id),
  CONSTRAINT product_images_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE
);

-- 4. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  pin text NOT NULL,
  country text NOT NULL DEFAULT 'India',
  notes text,
  subtotal numeric NOT NULL,
  shipping numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL,
  payment_method text NOT NULL DEFAULT 'online',
  status text NOT NULL DEFAULT 'pending',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  payment_error text,
  razorpay_payment_id text,
  payment_retry_count integer DEFAULT 0,
  last_payment_attempt_at timestamp with time zone,
  user_id uuid,
  order_type text DEFAULT 'retail', -- 'retail' or 'wholesale'
  wholesale_note text,
  CONSTRAINT orders_pkey PRIMARY KEY (id),
  CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL
);

-- 5. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  order_id bigint NOT NULL,
  product_id bigint,
  slug text NOT NULL,
  title text NOT NULL,
  price numeric NOT NULL,
  qty integer NOT NULL,
  size text, -- Holds kite size or reel length chosen by user
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT order_items_pkey PRIMARY KEY (id),
  CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE,
  CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE SET NULL
);

-- 6. PAYMENT ATTEMPTS TABLE
CREATE TABLE IF NOT EXISTS public.payment_attempts (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  order_id bigint NOT NULL,
  attempt_number integer NOT NULL,
  status text NOT NULL,
  error_message text,
  razorpay_payment_id text,
  razorpay_order_id text,
  payment_response jsonb,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT payment_attempts_pkey PRIMARY KEY (id),
  CONSTRAINT payment_attempts_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE
);

-- 7. PROFILES TABLE (Linked with Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid NOT NULL,
  email text NOT NULL,
  phone text,
  first_name text,
  last_name text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- 8. CUSTOMERS TABLE (Summary CRM)
CREATE TABLE IF NOT EXISTS public.customers (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL UNIQUE,
  phone text,
  address text,
  city text,
  state text,
  pin text,
  country text DEFAULT 'India',
  total_orders integer DEFAULT 0,
  total_spent numeric DEFAULT 0,
  last_order_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT customers_pkey PRIMARY KEY (id)
);

-- 9. CONTACT SUBMISSIONS TABLE
CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  message text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT contact_submissions_pkey PRIMARY KEY (id)
);

-- 10. SPECIAL INQUIRIES TABLE (Wholesale / Festival Kit / Custom)
CREATE TABLE IF NOT EXISTS public.special_inquiries (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  message text NOT NULL,
  inquiry_type text NOT NULL, -- 'wholesale-enquiry', 'bulk-order', etc.
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT special_inquiries_pkey PRIMARY KEY (id)
);

-- 11. WHOLESALE TIERS TABLE
CREATE TABLE IF NOT EXISTS public.wholesale_tiers (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  product_id bigint,
  tier_name text NOT NULL,
  min_qty integer NOT NULL,
  max_qty integer,
  discount_percentage numeric NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT wholesale_tiers_pkey PRIMARY KEY (id),
  CONSTRAINT wholesale_tiers_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE
);

-- 12. DISCOUNT CODES TABLE
CREATE TABLE IF NOT EXISTS public.discount_codes (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  code text NOT NULL UNIQUE,
  discount_type text NOT NULL DEFAULT 'percentage', -- 'percentage' or 'flat'
  value numeric NOT NULL,
  min_order_amount numeric DEFAULT 0,
  active boolean DEFAULT true,
  valid_from timestamp with time zone DEFAULT now(),
  valid_to timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT discount_codes_pkey PRIMARY KEY (id)
);

-- ─── ROW LEVEL SECURITY (RLS) POLICIES ───────────────────────────────────────

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.special_inquiries ENABLE ROW LEVEL SECURITY;

-- Categories & Products: Public Read
CREATE POLICY "Public can view available categories" ON public.categories FOR SELECT USING (available = true);
CREATE POLICY "Public can view available products" ON public.products FOR SELECT USING (available = true);
CREATE POLICY "Public can view product images" ON public.product_images FOR SELECT USING (true);

-- Orders: Users can read their own orders; Anonymous can create during checkout
CREATE POLICY "Anyone can create order" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can read own orders" ON public.orders FOR SELECT USING (
  (auth.uid() = user_id) OR (user_id IS NULL) OR (email = (auth.jwt() ->> 'email'))
);
CREATE POLICY "Anon update own orders status" ON public.orders FOR UPDATE USING (true) WITH CHECK (true);

-- Order Items
CREATE POLICY "Anyone can insert order items" ON public.order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can view order items" ON public.order_items FOR SELECT USING (true);

-- Payment attempts
CREATE POLICY "Anyone can insert payment attempt" ON public.payment_attempts FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update payment attempt" ON public.payment_attempts FOR UPDATE USING (true);

-- Profiles
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Inquiries
CREATE POLICY "Anyone can insert contact" ON public.contact_submissions FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can insert special inquiry" ON public.special_inquiries FOR INSERT WITH CHECK (true);

-- ─── SEED DEFAULT CATEGORIES ─────────────────────────────────────────────────

INSERT INTO public.categories (name, slug, image_url, available, home) VALUES
('Kites (Patang)', 'kites', 'kites-category.jpg', true, true),
('Manja & Flying Threads', 'manja-threads', 'manja-category.jpg', true, true),
('Firki & Reels (Charkhi)', 'accessories', 'firki-category.jpg', true, true),
('Festival Combo Packs', 'combo-packs', 'combos-category.jpg', true, true),
('Uttarayan Specials', 'uttarayan-specials', 'uttarayan-category.jpg', true, true)
ON CONFLICT (slug) DO NOTHING;

-- Done!

