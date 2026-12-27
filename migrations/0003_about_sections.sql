CREATE TABLE IF NOT EXISTS about_sections (
  section TEXT PRIMARY KEY CHECK (section IN ('identity', 'work', 'values', 'funding', 'team')),
  visible INTEGER NOT NULL DEFAULT 1 CHECK (visible IN (0, 1)),
  configured INTEGER NOT NULL DEFAULT 0 CHECK (configured IN (0, 1)),
  image_path TEXT,
  image_url TEXT
);
