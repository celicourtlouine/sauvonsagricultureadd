CREATE TABLE IF NOT EXISTS editorial_standards (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL,
  title_fr TEXT NOT NULL,
  title_en TEXT,
  body_fr TEXT NOT NULL,
  body_en TEXT
);
