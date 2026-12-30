-- ============================================================
-- SAUVONS L'AGRICULTURE - CLOUDFLARE D1 SCHEMA (SQLITE)
-- ============================================================

PRAGMA foreign_keys = ON;

-- ============================================================
-- 1. UTILISATEURS & AUTHENTIFICATION (remplace auth.users)
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT,
  email_verified INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

CREATE TABLE IF NOT EXISTS user_profiles (
  id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  first_name TEXT,
  last_name TEXT,
  avatar_url TEXT,
  primary_role TEXT NOT NULL DEFAULT 'reader',
  team_code TEXT,
  writer_bio_fr TEXT,
  writer_bio_en TEXT,
  phone_number TEXT,
  preferred_language TEXT DEFAULT 'fr',
  email_notifications INTEGER DEFAULT 1,
  newsletter_subscribed INTEGER DEFAULT 0,
  is_active INTEGER DEFAULT 1,
  account_status TEXT DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_user_profiles_primary_role ON user_profiles(primary_role);
CREATE INDEX IF NOT EXISTS idx_user_profiles_account_status ON user_profiles(account_status);

CREATE TABLE IF NOT EXISTS editor_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'redacteur' CHECK (role IN ('redacteur', 'chef')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'blocked')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  approved_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_editor_profiles_status_created
  ON editor_profiles(status, created_at DESC);

CREATE TABLE IF NOT EXISTS user_roles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('reader', 'writer', 'admin', 'customer', 'moderator')),
  is_verified INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  verified_at TEXT,
  verified_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE(user_id, role)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON user_roles(role);

CREATE TABLE IF NOT EXISTS login_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  email TEXT NOT NULL CHECK (length(email) > 0),
  login_type TEXT NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  device_name TEXT,
  browser TEXT,
  success INTEGER NOT NULL DEFAULT 0,
  failure_reason TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_login_logs_user ON login_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_login_logs_email ON login_logs(email);
CREATE INDEX IF NOT EXISTS idx_login_logs_created_at ON login_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS auth_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_user_expires
  ON auth_sessions(user_id, expires_at);

CREATE TABLE IF NOT EXISTS auth_login_attempts (
  email TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started_at TEXT NOT NULL,
  locked_until TEXT
);

-- ============================================================
-- 2. ÉDITORIAL : ARTICLES, CATÉGORIES & COMMENTAIRES
-- ============================================================

CREATE TABLE IF NOT EXISTS article_categories (
  id TEXT PRIMARY KEY,
  slug_fr TEXT NOT NULL UNIQUE,
  slug_en TEXT NOT NULL UNIQUE,
  name_fr TEXT NOT NULL CHECK (length(name_fr) > 0),
  name_en TEXT NOT NULL CHECK (length(name_en) > 0),
  description_fr TEXT,
  description_en TEXT,
  color TEXT DEFAULT '#3B82F6',
  icon TEXT DEFAULT 'newspaper',
  sort_order INTEGER DEFAULT 0,
  is_active INTEGER DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_categories_slug_fr ON article_categories(slug_fr);
CREATE INDEX IF NOT EXISTS idx_categories_slug_en ON article_categories(slug_en);

CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  section TEXT NOT NULL DEFAULT 'actualites'
    CHECK (section IN ('actualites', 'entretiens', 'explicatifs', 'portraits', 'opinions', 'reportages')),
  title_fr TEXT NOT NULL,
  title_en TEXT,
  excerpt_fr TEXT NOT NULL DEFAULT '',
  excerpt_en TEXT,
  body_fr TEXT NOT NULL DEFAULT '',
  body_en TEXT,
  author TEXT NOT NULL DEFAULT '',
  image_path TEXT,
  image_url TEXT,
  read_time TEXT NOT NULL DEFAULT '2 min',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  gallery TEXT NOT NULL DEFAULT '[]',
  view_count INTEGER DEFAULT 0,
  comment_count INTEGER DEFAULT 0,
  author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  published_at TEXT,
  is_deleted INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status);
CREATE INDEX IF NOT EXISTS idx_articles_published_at ON articles(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_section_status_date
  ON articles(section, status, published_at DESC);

CREATE TABLE IF NOT EXISTS videos (
  id TEXT PRIMARY KEY,
  youtube_id TEXT NOT NULL UNIQUE,
  youtube_url TEXT NOT NULL,
  title_fr TEXT NOT NULL,
  title_en TEXT,
  description_fr TEXT NOT NULL DEFAULT '',
  description_en TEXT,
  author TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TEXT NOT NULL DEFAULT (datetime('now')),
  author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_videos_status_published_at
  ON videos(status, published_at DESC);

CREATE TABLE IF NOT EXISTS partnership_rate_limits (
  key TEXT PRIMARY KEY,
  window_started_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS article_comments (
  id TEXT PRIMARY KEY,
  article_id TEXT NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  parent_comment_id TEXT REFERENCES article_comments(id) ON DELETE CASCADE,
  author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  author_email TEXT NOT NULL,
  content TEXT NOT NULL CHECK (length(content) > 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  like_count INTEGER DEFAULT 0 CHECK (like_count >= 0),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  is_deleted INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_comments_article ON article_comments(article_id);
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON article_comments(created_at DESC);

CREATE TRIGGER IF NOT EXISTS trg_comments_insert_count
AFTER INSERT ON article_comments
WHEN NEW.is_deleted = 0
BEGIN
  UPDATE articles
  SET comment_count = comment_count + 1
  WHERE id = NEW.article_id AND is_deleted = 0;
END;

CREATE TRIGGER IF NOT EXISTS trg_comments_delete_count
AFTER DELETE ON article_comments
WHEN OLD.is_deleted = 0
BEGIN
  UPDATE articles
  SET comment_count = CASE WHEN comment_count > 0 THEN comment_count - 1 ELSE 0 END
  WHERE id = OLD.article_id AND is_deleted = 0;
END;

-- ============================================================
-- 3. BOUTIQUE : CATÉGORIES, PRODUITS, COMMANDES, PAIEMENTS, COUPONS
-- ============================================================

CREATE TABLE IF NOT EXISTS product_categories (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_fr TEXT NOT NULL CHECK (length(name_fr) > 0),
  name_en TEXT NOT NULL CHECK (length(name_en) > 0),
  description_fr TEXT,
  description_en TEXT,
  color TEXT DEFAULT '#3B82F6',
  icon TEXT DEFAULT 'shopping-bag',
  sort_order INTEGER DEFAULT 0,
  is_active INTEGER DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_product_categories_slug ON product_categories(slug);
CREATE INDEX IF NOT EXISTS idx_product_categories_active ON product_categories(is_active);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_fr TEXT NOT NULL CHECK (length(name_fr) > 0),
  name_en TEXT NOT NULL CHECK (length(name_en) > 0),
  description_fr TEXT NOT NULL CHECK (length(description_fr) > 0),
  description_en TEXT NOT NULL CHECK (length(description_en) > 0),
  category_id TEXT NOT NULL REFERENCES product_categories(id) ON DELETE RESTRICT,
  price_htg REAL NOT NULL CHECK (price_htg > 0),
  discount_percent REAL DEFAULT 0 CHECK (discount_percent >= 0 AND discount_percent <= 100),
  discount_until TEXT,
  stock_quantity INTEGER,
  stock_reserved INTEGER DEFAULT 0,
  type TEXT NOT NULL CHECK (type IN ('subscription', 'book', 'video', 'podcast', 'tool', 'other')),
  subscription_duration_months INTEGER,
  featured_image TEXT NOT NULL,
  gallery TEXT NOT NULL DEFAULT '[]',
  features TEXT NOT NULL,
  specifications TEXT,
  is_physical INTEGER DEFAULT 0,
  weight_kg REAL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  view_count INTEGER DEFAULT 0,
  sales_count INTEGER DEFAULT 0,
  average_rating REAL,
  meta_description_fr TEXT,
  meta_description_en TEXT,
  tags TEXT NOT NULL DEFAULT '[]',
  creator_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  published_at TEXT,
  is_deleted INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_published_at ON products(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_type ON products(type);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_number TEXT UNIQUE NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL CHECK (customer_email LIKE '%@%'),
  customer_phone TEXT,
  shipping_address_line1 TEXT,
  shipping_address_line2 TEXT,
  shipping_city TEXT,
  shipping_postal_code TEXT,
  shipping_country TEXT DEFAULT 'Haiti',
  subtotal_htg REAL NOT NULL,
  shipping_cost_htg REAL DEFAULT 0,
  tax_htg REAL DEFAULT 0,
  discount_htg REAL DEFAULT 0,
  total_htg REAL NOT NULL CHECK (total_htg > 0),
  currency TEXT DEFAULT 'HTG',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'paid', 'processing', 'shipped', 'delivered', 'cancelled')),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),
  payment_method TEXT,
  stripe_payment_id TEXT,
  coupon_code TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  paid_at TEXT,
  shipped_at TEXT,
  delivered_at TEXT,
  is_deleted INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name_fr TEXT NOT NULL,
  product_name_en TEXT NOT NULL,
  product_slug TEXT NOT NULL,
  unit_price_htg REAL NOT NULL CHECK (unit_price_htg > 0),
  discount_percent REAL DEFAULT 0,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  subtotal_htg REAL NOT NULL,
  discount_htg REAL DEFAULT 0,
  total_htg REAL NOT NULL CHECK (total_htg > 0),
  attributes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  payment_intent_id TEXT UNIQUE,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  amount_htg REAL NOT NULL CHECK (amount_htg > 0),
  currency TEXT DEFAULT 'HTG',
  stripe_payment_id TEXT UNIQUE,
  stripe_customer_id TEXT,
  stripe_response TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'succeeded', 'failed', 'cancelled')),
  payment_method TEXT CHECK (payment_method IN ('card', 'mobile_money', 'check')),
  payment_method_details TEXT,
  failure_code TEXT,
  failure_message TEXT,
  stripe_webhook_id TEXT,
  webhook_processed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  processed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_stripe_id ON payments(stripe_payment_id);

CREATE TABLE IF NOT EXISTS coupons (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL CHECK (length(code) > 0),
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'fixed')),
  discount_value REAL NOT NULL CHECK (discount_value > 0),
  max_uses INTEGER,
  times_used INTEGER DEFAULT 0,
  min_purchase_htg REAL,
  applicable_categories TEXT NOT NULL DEFAULT '[]',
  applicable_products TEXT NOT NULL DEFAULT '[]',
  valid_from TEXT NOT NULL,
  valid_until TEXT NOT NULL,
  is_active INTEGER DEFAULT 1,
  description TEXT,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (valid_from < valid_until)
);

CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code);
CREATE INDEX IF NOT EXISTS idx_coupons_active ON coupons(is_active);

-- ============================================================
-- 4. INFOLETTRE & ADMINISTRATION
-- ============================================================

CREATE TABLE IF NOT EXISTS newsletters (
  id TEXT PRIMARY KEY,
  subject_fr TEXT NOT NULL CHECK (length(subject_fr) > 0),
  subject_en TEXT NOT NULL CHECK (length(subject_en) > 0),
  content_fr TEXT NOT NULL,
  content_en TEXT NOT NULL,
  recipient_type TEXT NOT NULL,
  recipient_emails TEXT NOT NULL DEFAULT '[]',
  sent_count INTEGER DEFAULT 0,
  bounce_count INTEGER DEFAULT 0,
  open_count INTEGER DEFAULT 0,
  scheduled_at TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'sending', 'sent', 'failed')),
  created_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  sent_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_newsletters_status ON newsletters(status);
CREATE INDEX IF NOT EXISTS idx_newsletters_created_at ON newsletters(created_at DESC);

CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE CHECK (email LIKE '%@%'),
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active',
  frequency TEXT DEFAULT 'weekly',
  interests TEXT NOT NULL DEFAULT '[]',
  confirmed_at TEXT,
  confirmation_token TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  unsubscribed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_newsletter_subs_email ON newsletter_subscriptions(email);
CREATE INDEX IF NOT EXISTS idx_newsletter_subs_status ON newsletter_subscriptions(status);

CREATE TABLE IF NOT EXISTS settings (
  id TEXT PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value TEXT NOT NULL,
  description TEXT,
  value_type TEXT,
  is_public INTEGER DEFAULT 0,
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_settings_key ON settings(key);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  table_name TEXT NOT NULL CHECK (length(table_name) > 0),
  record_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  old_values TEXT,
  new_values TEXT,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_table ON audit_logs(table_name, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- ============================================================
-- 5. À PROPOS : ÉQUIPE & PARTENAIRES
-- ============================================================

CREATE TABLE IF NOT EXISTS team_members (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL CHECK (length(first_name) > 0),
  last_name TEXT NOT NULL CHECK (length(last_name) > 0),
  role_fr TEXT NOT NULL,
  role_en TEXT NOT NULL,
  bio_fr TEXT,
  bio_en TEXT,
  email TEXT,
  phone TEXT,
  social_links TEXT NOT NULL DEFAULT '{}',
  avatar_url TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  is_active INTEGER DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_team_members_active ON team_members(is_active);
CREATE INDEX IF NOT EXISTS idx_team_members_sort ON team_members(sort_order);

CREATE TABLE IF NOT EXISTS partners (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_fr TEXT NOT NULL CHECK (length(name_fr) > 0),
  name_en TEXT NOT NULL CHECK (length(name_en) > 0),
  description_fr TEXT,
  description_en TEXT,
  partner_type TEXT NOT NULL,
  website TEXT,
  logo_url TEXT,
  contact_email TEXT,
  contact_name TEXT,
  sort_order INTEGER DEFAULT 0,
  is_active INTEGER DEFAULT 1,
  featured INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_partners_active ON partners(is_active);
CREATE INDEX IF NOT EXISTS idx_partners_featured ON partners(featured);

CREATE TABLE IF NOT EXISTS about_page (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  tagline_fr TEXT,
  tagline_en TEXT,
  kicker_fr TEXT NOT NULL DEFAULT '',
  kicker_en TEXT,
  title_fr TEXT NOT NULL DEFAULT '',
  title_en TEXT,
  lead_fr TEXT NOT NULL DEFAULT '',
  lead_en TEXT,
  hero_path TEXT,
  hero_url TEXT,
  story_image_path TEXT,
  story_image_url TEXT,
  story_kicker_fr TEXT NOT NULL DEFAULT '',
  story_kicker_en TEXT,
  story_title_fr TEXT NOT NULL DEFAULT '',
  story_title_en TEXT,
  story1_fr TEXT NOT NULL DEFAULT '',
  story1_en TEXT,
  story2_fr TEXT NOT NULL DEFAULT '',
  story2_en TEXT,
  story3_fr TEXT NOT NULL DEFAULT '',
  story3_en TEXT,
  quote_fr TEXT NOT NULL DEFAULT '',
  quote_en TEXT,
  quote_author_fr TEXT NOT NULL DEFAULT '',
  quote_author_en TEXT,
  stats_kicker_fr TEXT NOT NULL DEFAULT '',
  stats_kicker_en TEXT,
  values_kicker_fr TEXT NOT NULL DEFAULT '',
  values_kicker_en TEXT,
  values_intro_fr TEXT,
  values_intro_en TEXT,
  mission_title_fr TEXT,
  mission_title_en TEXT,
  mission_intro_fr TEXT,
  mission_intro_en TEXT,
  funding_title_fr TEXT,
  funding_title_en TEXT,
  funding_intro_fr TEXT,
  funding_intro_en TEXT,
  funding_note_fr TEXT,
  funding_note_en TEXT,
  team_title_fr TEXT NOT NULL DEFAULT '',
  team_title_en TEXT,
  team_text_fr TEXT NOT NULL DEFAULT '',
  team_text_en TEXT,
  cta_title_fr TEXT NOT NULL DEFAULT '',
  cta_title_en TEXT,
  cta_text_fr TEXT NOT NULL DEFAULT '',
  cta_text_en TEXT,
  contact_title_fr TEXT NOT NULL DEFAULT '',
  contact_title_en TEXT,
  contact_address_fr TEXT NOT NULL DEFAULT '',
  contact_address_en TEXT,
  contact_phone_fr TEXT NOT NULL DEFAULT '',
  contact_phone_en TEXT,
  contact_email_fr TEXT NOT NULL DEFAULT '',
  contact_email_en TEXT,
  contact_hours_fr TEXT NOT NULL DEFAULT '',
  contact_hours_en TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS about_blocks (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('stat', 'timeline', 'value', 'team', 'mission', 'funding', 'donate')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  meta TEXT NOT NULL DEFAULT '',
  title_fr TEXT NOT NULL DEFAULT '',
  title_en TEXT,
  subtitle_fr TEXT NOT NULL DEFAULT '',
  subtitle_en TEXT,
  text_fr TEXT NOT NULL DEFAULT '',
  text_en TEXT,
  image_path TEXT,
  image_url TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_about_blocks_kind_order
  ON about_blocks(kind, sort_order);

CREATE TABLE IF NOT EXISTS about_sections (
  section TEXT PRIMARY KEY CHECK (section IN ('identity', 'work', 'values', 'funding', 'team')),
  visible INTEGER NOT NULL DEFAULT 1 CHECK (visible IN (0, 1)),
  configured INTEGER NOT NULL DEFAULT 0 CHECK (configured IN (0, 1)),
  image_path TEXT,
  image_url TEXT
);

CREATE TABLE IF NOT EXISTS editorial_standards (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL,
  title_fr TEXT NOT NULL,
  title_en TEXT,
  body_fr TEXT NOT NULL,
  body_en TEXT
);

-- ============================================================
-- 6. DONNÉES INITIALES (SAMPLE DATA)
-- ============================================================

INSERT OR IGNORE INTO product_categories (id, slug, name_fr, name_en, sort_order) VALUES
  ('cat-sub', 'abonnements', 'Abonnements', 'Subscriptions', 1),
  ('cat-book', 'livres', 'Livres', 'Books', 2),
  ('cat-vid', 'videos', 'Vidéos', 'Videos', 3),
  ('cat-pod', 'podcasts', 'Podcasts', 'Podcasts', 4),
  ('cat-tool', 'outils', 'Outils', 'Tools', 5),
  ('cat-general', 'catalogue-general', 'Autres produits', 'Other products', 6);

INSERT OR IGNORE INTO products (
  id, slug, name_fr, name_en, description_fr, description_en,
  category_id, price_htg, type, featured_image, features,
  status, published_at
) VALUES (
  'prod-sub-annuel',
  'abonnement-numerique-annuel',
  'Abonnement Numérique Annuel',
  'Annual Digital Subscription',
  'Accès illimité à tous les articles et ressources numériques',
  'Unlimited access to all articles and digital resources',
  'cat-sub',
  2800.00,
  'subscription',
  'https://via.placeholder.com/400x300?text=Subscription',
  '{"fr":["Accès illimité","Vidéos complètes","Documents PDF"],"en":["Unlimited access","Full videos","PDF documents"]}',
  'published',
  datetime('now')
);