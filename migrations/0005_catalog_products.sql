-- Back up D1 before running this migration. It preserves products and their order items.
CREATE TABLE migration_catalog_guard (ok INTEGER NOT NULL CHECK (ok = 1));
INSERT INTO migration_catalog_guard (ok)
SELECT 0 FROM sqlite_schema AS s, pragma_foreign_key_list(s.name) AS fk
WHERE s.type = 'table' AND s.name <> '_cf_KV'
  AND ((fk."table" = 'products' AND s.name <> 'order_items')
    OR fk."table" = 'order_items')
LIMIT 1;
INSERT INTO migration_catalog_guard (ok)
SELECT 0 FROM sqlite_schema
WHERE tbl_name IN ('products', 'order_items') AND sql IS NOT NULL
  AND ((type = 'index' AND name NOT IN (
    'idx_products_category', 'idx_products_status', 'idx_products_published_at', 'idx_products_type',
    'idx_order_items_order', 'idx_order_items_product'
  )) OR type = 'trigger')
LIMIT 1;
INSERT INTO migration_catalog_guard (ok)
SELECT 0 FROM pragma_table_info('products')
WHERE name NOT IN ('id', 'slug', 'name_fr', 'name_en', 'description_fr', 'description_en',
  'category_id', 'price_htg', 'discount_percent', 'discount_until', 'stock_quantity', 'stock_reserved',
  'type', 'subscription_duration_months', 'featured_image', 'gallery', 'features', 'specifications',
  'is_physical', 'weight_kg', 'status', 'view_count', 'sales_count', 'average_rating',
  'meta_description_fr', 'meta_description_en', 'tags', 'creator_id', 'created_at', 'updated_at',
  'published_at', 'is_deleted')
UNION ALL
SELECT 0 FROM pragma_table_info('order_items')
WHERE name NOT IN ('id', 'order_id', 'product_id', 'product_name_fr', 'product_name_en', 'product_slug',
  'unit_price_htg', 'discount_percent', 'quantity', 'subtotal_htg', 'discount_htg', 'total_htg',
  'attributes', 'created_at')
LIMIT 1;
DROP TABLE migration_catalog_guard;

CREATE TABLE products_new (
  id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL,
  name_fr TEXT NOT NULL CHECK (length(name_fr) > 0),
  name_en TEXT NOT NULL CHECK (length(name_en) > 0),
  description_fr TEXT NOT NULL CHECK (length(description_fr) > 0),
  description_en TEXT NOT NULL CHECK (length(description_en) > 0),
  category_id TEXT NOT NULL REFERENCES product_categories(id) ON DELETE RESTRICT,
  price_htg REAL NOT NULL CHECK (price_htg > 0),
  discount_percent REAL DEFAULT 0 CHECK (discount_percent >= 0 AND discount_percent <= 100),
  discount_until TEXT, stock_quantity INTEGER, stock_reserved INTEGER DEFAULT 0,
  type TEXT NOT NULL CHECK (type IN ('subscription', 'book', 'video', 'podcast', 'tool', 'other')),
  subscription_duration_months INTEGER, featured_image TEXT NOT NULL,
  gallery TEXT NOT NULL DEFAULT '[]', features TEXT NOT NULL, specifications TEXT,
  is_physical INTEGER DEFAULT 0, weight_kg REAL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  view_count INTEGER DEFAULT 0, sales_count INTEGER DEFAULT 0, average_rating REAL,
  meta_description_fr TEXT, meta_description_en TEXT, tags TEXT NOT NULL DEFAULT '[]',
  creator_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  published_at TEXT, is_deleted INTEGER DEFAULT 0
);
INSERT INTO products_new SELECT id, slug, name_fr, name_en, description_fr, description_en,
  category_id, price_htg, discount_percent, discount_until, stock_quantity, stock_reserved,
  type, subscription_duration_months, featured_image, gallery, features, specifications,
  is_physical, weight_kg, status, view_count, sales_count, average_rating,
  meta_description_fr, meta_description_en, tags, creator_id, created_at, updated_at, published_at, is_deleted
FROM products;

CREATE TABLE order_items_backup AS SELECT * FROM order_items;
DROP TABLE order_items;
DROP TABLE products;
ALTER TABLE products_new RENAME TO products;
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_published_at ON products(published_at DESC);
CREATE INDEX idx_products_type ON products(type);

CREATE TABLE order_items (
  id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name_fr TEXT NOT NULL, product_name_en TEXT NOT NULL, product_slug TEXT NOT NULL,
  unit_price_htg REAL NOT NULL CHECK (unit_price_htg > 0), discount_percent REAL DEFAULT 0,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0), subtotal_htg REAL NOT NULL,
  discount_htg REAL DEFAULT 0, total_htg REAL NOT NULL CHECK (total_htg > 0), attributes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO order_items SELECT id, order_id, product_id, product_name_fr, product_name_en, product_slug,
  unit_price_htg, discount_percent, quantity, subtotal_htg, discount_htg, total_htg, attributes, created_at
FROM order_items_backup;
DROP TABLE order_items_backup;
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);

INSERT INTO product_categories (id, slug, name_fr, name_en, sort_order)
VALUES ('cat-general', 'catalogue-general', 'Autres produits', 'Other products', 6)
ON CONFLICT(id) DO NOTHING;
