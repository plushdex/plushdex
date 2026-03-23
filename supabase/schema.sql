-- ============================================================
-- PlushDex Database Schema for Supabase
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- ============================================================
-- ENUMS
-- ============================================================
CREATE TYPE plush_status AS ENUM ('In Stock', 'Retired');
CREATE TYPE plush_rarity AS ENUM ('Common', 'Uncommon', 'Rare', 'Grail');
CREATE TYPE line_status AS ENUM ('Active', 'Discontinued');
CREATE TYPE fake_risk AS ENUM ('Low', 'Medium', 'High');
CREATE TYPE submission_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE news_category AS ENUM ('New Release', 'Restock', 'Event', 'Database Update');
CREATE TYPE image_angle AS ENUM ('front', 'side', 'back', 'tag_hang', 'tag_tush', 'other');

-- ============================================================
-- POKEMON TABLE
-- ============================================================
CREATE TABLE pokemon (
  id INTEGER PRIMARY KEY,                    -- National Dex number
  name TEXT NOT NULL UNIQUE,
  types TEXT[] NOT NULL DEFAULT '{}',         -- e.g. {'Electric'} or {'Ghost','Poison'}
  generation INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_pokemon_name ON pokemon(name);
CREATE INDEX idx_pokemon_gen ON pokemon(generation);

-- ============================================================
-- PLUSH LINES TABLE
-- ============================================================
CREATE TABLE plush_lines (
  id TEXT PRIMARY KEY,                       -- URL-safe slug, e.g. 'sitting-cuties'
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  year_start INTEGER,
  year_end INTEGER,                          -- NULL = still active
  status line_status NOT NULL DEFAULT 'Active',
  price_range TEXT,                           -- e.g. '$10–14'
  size_range TEXT,                            -- e.g. '4–5"'
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- PLUSH TABLE (the core table)
-- ============================================================
CREATE TABLE plush (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  pokemon_id INTEGER NOT NULL REFERENCES pokemon(id),
  line_id TEXT REFERENCES plush_lines(id),
  brand TEXT,
  retailer TEXT,
  year_released INTEGER,
  price TEXT,                                 -- Stored as text to handle multiple currencies
  currency TEXT DEFAULT 'USD',                -- 'USD', 'JPY', 'GBP', 'EUR', 'AUD'
  size TEXT,                                  -- e.g. '4.5"'
  weight TEXT,                                -- e.g. '3 oz'
  materials TEXT,
  sku TEXT,
  regions TEXT[] DEFAULT '{}',                -- e.g. {'NA','EU','JP'}
  status plush_status NOT NULL DEFAULT 'In Stock',
  rarity plush_rarity NOT NULL DEFAULT 'Common',
  exclusive TEXT,                             -- NULL if not exclusive, else e.g. 'Pokémon Center'
  last_restock TEXT,                          -- e.g. 'Feb 2026' or NULL
  description TEXT,

  -- Tag / authentication info
  hang_tag_info TEXT,
  tush_tag_info TEXT,

  -- Counterfeit guide
  fake_risk_level fake_risk,
  fake_tips TEXT[] DEFAULT '{}',              -- Array of tip strings
  fake_known_counterfeits TEXT,               -- Free text about known fakes

  -- Metadata
  submitted_by UUID REFERENCES auth.users(id),
  approved_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_plush_pokemon ON plush(pokemon_id);
CREATE INDEX idx_plush_line ON plush(line_id);
CREATE INDEX idx_plush_status ON plush(status);
CREATE INDEX idx_plush_rarity ON plush(rarity);
CREATE INDEX idx_plush_name ON plush USING gin(to_tsvector('english', name));

-- ============================================================
-- PLUSH IMAGES TABLE
-- ============================================================
CREATE TABLE plush_images (
  id SERIAL PRIMARY KEY,
  plush_id INTEGER NOT NULL REFERENCES plush(id) ON DELETE CASCADE,
  angle image_angle NOT NULL DEFAULT 'front',
  storage_path TEXT NOT NULL,                 -- Path in Supabase Storage
  is_primary BOOLEAN DEFAULT false,           -- Which image shows as the main thumbnail
  width INTEGER,
  height INTEGER,
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_plush_images_plush ON plush_images(plush_id);

-- ============================================================
-- NEWS TABLE
-- ============================================================
CREATE TABLE news (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT,
  body TEXT[] DEFAULT '{}',                   -- Array of paragraph strings
  category news_category NOT NULL,
  author TEXT DEFAULT 'PlushDex Team',
  pokemon_mentioned TEXT[] DEFAULT '{}',       -- Pokémon names mentioned
  lines_mentioned TEXT[] DEFAULT '{}',         -- Line names mentioned
  published_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_news_category ON news(category);
CREATE INDEX idx_news_published ON news(published_at DESC);

-- ============================================================
-- USER PROFILES (extends Supabase auth.users)
-- ============================================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  is_admin BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Auto-create profile when user signs up
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', 'Collector'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- COLLECTIONS TABLE (user owns this plush)
-- ============================================================
CREATE TABLE collections (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plush_id INTEGER NOT NULL REFERENCES plush(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ DEFAULT now(),
  notes TEXT,                                 -- Optional personal notes
  condition TEXT,                             -- e.g. 'Mint with tags', 'Used, no tags'
  purchase_price TEXT,                        -- What they actually paid
  PRIMARY KEY (user_id, plush_id)
);

-- ============================================================
-- WISHLISTS TABLE
-- ============================================================
CREATE TABLE wishlists (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plush_id INTEGER NOT NULL REFERENCES plush(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ DEFAULT now(),
  max_price TEXT,                             -- Max they'd pay
  priority INTEGER DEFAULT 0,                -- 0=normal, 1=high, 2=grail hunt
  PRIMARY KEY (user_id, plush_id)
);

-- ============================================================
-- SUBMISSIONS TABLE (pending plush entries from community)
-- ============================================================
CREATE TABLE submissions (
  id SERIAL PRIMARY KEY,
  pokemon_name TEXT NOT NULL,
  pokemon_dex INTEGER,
  plush_name TEXT NOT NULL,
  line_name TEXT,
  brand TEXT,
  retailer TEXT,
  year_released INTEGER,
  price TEXT,
  currency TEXT DEFAULT 'USD',
  size TEXT,
  weight TEXT,
  materials TEXT,
  sku TEXT,
  regions TEXT[] DEFAULT '{}',
  status_suggestion plush_status,
  rarity_suggestion plush_rarity,
  exclusive TEXT,
  description TEXT,
  hang_tag_info TEXT,
  tush_tag_info TEXT,
  submitter_name TEXT,
  notes TEXT,

  -- Review workflow
  review_status submission_status NOT NULL DEFAULT 'pending',
  submitted_by UUID REFERENCES auth.users(id),
  reviewed_by UUID REFERENCES auth.users(id),
  review_notes TEXT,
  published_plush_id INTEGER REFERENCES plush(id),  -- Links to created plush entry after approval

  created_at TIMESTAMPTZ DEFAULT now(),
  reviewed_at TIMESTAMPTZ
);

CREATE INDEX idx_submissions_status ON submissions(review_status);

-- ============================================================
-- SUBMISSION IMAGES (pending, before approval)
-- ============================================================
CREATE TABLE submission_images (
  id SERIAL PRIMARY KEY,
  submission_id INTEGER NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  angle image_angle NOT NULL DEFAULT 'front',
  storage_path TEXT NOT NULL,                 -- Path in pending-images bucket
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- EDIT SUGGESTIONS TABLE
-- ============================================================
CREATE TABLE edit_suggestions (
  id SERIAL PRIMARY KEY,
  plush_id INTEGER NOT NULL REFERENCES plush(id) ON DELETE CASCADE,
  fields TEXT[] NOT NULL,                     -- Which fields need correcting
  correction TEXT NOT NULL,                   -- What it should say
  reason TEXT,                                -- Source / evidence
  contact TEXT,                               -- Submitter contact info

  review_status submission_status NOT NULL DEFAULT 'pending',
  submitted_by UUID REFERENCES auth.users(id),
  reviewed_by UUID REFERENCES auth.users(id),
  review_notes TEXT,

  created_at TIMESTAMPTZ DEFAULT now(),
  reviewed_at TIMESTAMPTZ
);

CREATE INDEX idx_edit_suggestions_status ON edit_suggestions(review_status);
CREATE INDEX idx_edit_suggestions_plush ON edit_suggestions(plush_id);

-- ============================================================
-- VIEWS (convenient queries)
-- ============================================================

-- Pokémon with plush count
CREATE VIEW pokemon_with_counts AS
SELECT
  p.*,
  COALESCE(pc.plush_count, 0) AS plush_count
FROM pokemon p
LEFT JOIN (
  SELECT pokemon_id, COUNT(*) AS plush_count
  FROM plush
  GROUP BY pokemon_id
) pc ON p.id = pc.pokemon_id;

-- Plush lines with plush count
CREATE VIEW lines_with_counts AS
SELECT
  l.*,
  COALESCE(pc.plush_count, 0) AS plush_count
FROM plush_lines l
LEFT JOIN (
  SELECT line_id, COUNT(*) AS plush_count
  FROM plush
  GROUP BY line_id
) pc ON l.id = pc.line_id;

-- Plush with Pokémon name and line name (for list views)
CREATE VIEW plush_full AS
SELECT
  pl.*,
  pk.name AS pokemon_name,
  pk.types AS pokemon_types,
  pk.generation AS pokemon_gen,
  ln.name AS line_name,
  ln.brand AS line_brand,
  (SELECT storage_path FROM plush_images pi WHERE pi.plush_id = pl.id AND pi.is_primary = true LIMIT 1) AS primary_image
FROM plush pl
JOIN pokemon pk ON pl.pokemon_id = pk.id
LEFT JOIN plush_lines ln ON pl.line_id = ln.id;

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('plush-images', 'plush-images', true),
  ('pending-images', 'pending-images', false);

-- ============================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE pokemon ENABLE ROW LEVEL SECURITY;
ALTER TABLE plush_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE plush ENABLE ROW LEVEL SECURITY;
ALTER TABLE plush_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE news ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE submission_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE edit_suggestions ENABLE ROW LEVEL SECURITY;

-- Public read access for all content tables
CREATE POLICY "Public read" ON pokemon FOR SELECT USING (true);
CREATE POLICY "Public read" ON plush_lines FOR SELECT USING (true);
CREATE POLICY "Public read" ON plush FOR SELECT USING (true);
CREATE POLICY "Public read" ON plush_images FOR SELECT USING (true);
CREATE POLICY "Public read" ON news FOR SELECT USING (true);

-- Profiles: users can read all, update own
CREATE POLICY "Public read" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users update own" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Collections: users manage own
CREATE POLICY "Users read own" ON collections FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own" ON collections FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own" ON collections FOR DELETE USING (auth.uid() = user_id);

-- Wishlists: users manage own
CREATE POLICY "Users read own" ON wishlists FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own" ON wishlists FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own" ON wishlists FOR DELETE USING (auth.uid() = user_id);

-- Submissions: authenticated users can create, admins can read all
CREATE POLICY "Users create" ON submissions FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Users read own" ON submissions FOR SELECT USING (auth.uid() = submitted_by);
CREATE POLICY "Admin read all" ON submissions FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);
CREATE POLICY "Admin update" ON submissions FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

-- Edit suggestions: anyone authed can create, admins manage
CREATE POLICY "Users create" ON edit_suggestions FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Admin read all" ON edit_suggestions FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);
CREATE POLICY "Admin update" ON edit_suggestions FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

-- Submission images: submitter can insert, admins can read
CREATE POLICY "Users create own" ON submission_images FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM submissions WHERE id = submission_id AND submitted_by = auth.uid())
);
CREATE POLICY "Admin read" ON submission_images FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

-- Admin write policies for content tables
CREATE POLICY "Admin insert" ON plush FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);
CREATE POLICY "Admin update" ON plush FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);
CREATE POLICY "Admin delete" ON plush FOR DELETE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

CREATE POLICY "Admin insert" ON plush_images FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

CREATE POLICY "Admin manage" ON news FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

-- Storage policies
CREATE POLICY "Public read images" ON storage.objects FOR SELECT
  USING (bucket_id = 'plush-images');

CREATE POLICY "Admin upload images" ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'plush-images'
    AND EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
  );

CREATE POLICY "Authed upload pending" ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'pending-images'
    AND auth.uid() IS NOT NULL
  );

CREATE POLICY "Admin read pending" ON storage.objects FOR SELECT
  USING (
    bucket_id = 'pending-images'
    AND EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
  );

-- ============================================================
-- UPDATED_AT TRIGGER (auto-update timestamp)
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at BEFORE UPDATE ON plush
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON plush_lines
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON news
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- SEED: Make your first user an admin
-- After you sign up on the site, run this with your user ID:
-- UPDATE profiles SET is_admin = true WHERE id = 'your-user-uuid-here';
-- ============================================================
