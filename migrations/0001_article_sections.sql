-- Run once during maintenance, after backing up D1 and verifying its schema.
-- Abort if another table references articles or article_comments.
CREATE TABLE migration_section_guard (ok INTEGER NOT NULL CHECK (ok = 1));
INSERT INTO migration_section_guard (ok)
SELECT 0
FROM sqlite_schema AS s, pragma_foreign_key_list(s.name) AS fk
WHERE s.type = 'table'
  AND ((fk."table" = 'articles' AND s.name <> 'article_comments')
    OR (fk."table" = 'article_comments' AND s.name <> 'article_comments'))
LIMIT 1;
INSERT INTO migration_section_guard (ok)
SELECT 0 FROM sqlite_schema
WHERE tbl_name IN ('articles', 'article_comments') AND sql IS NOT NULL
  AND ((type = 'index' AND name NOT IN (
    'idx_articles_status', 'idx_articles_published_at', 'idx_articles_section_status_date',
    'idx_comments_article', 'idx_comments_created_at'
  )) OR (type = 'trigger' AND name NOT IN ('trg_comments_insert_count', 'trg_comments_delete_count')))
LIMIT 1;
INSERT INTO migration_section_guard (ok)
SELECT 0 FROM pragma_table_info('articles')
WHERE name NOT IN ('id', 'slug', 'section', 'title_fr', 'title_en', 'excerpt_fr', 'excerpt_en',
  'body_fr', 'body_en', 'author', 'image_path', 'image_url', 'read_time', 'status', 'gallery',
  'view_count', 'comment_count', 'author_id', 'created_at', 'updated_at', 'published_at', 'is_deleted')
UNION ALL
SELECT 0 FROM pragma_table_info('article_comments')
WHERE name NOT IN ('id', 'article_id', 'parent_comment_id', 'author_id', 'author_name', 'author_email',
  'content', 'status', 'like_count', 'created_at', 'updated_at', 'is_deleted')
LIMIT 1;
DROP TABLE migration_section_guard;

CREATE TABLE articles_new (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  section TEXT NOT NULL DEFAULT 'actualites'
    CHECK (section IN ('actualites', 'entretiens', 'explicatifs', 'portraits', 'economie', 'environnement', 'societe', 'productions', 'opinions', 'chroniques', 'reportages')),
  title_fr TEXT NOT NULL, title_en TEXT,
  excerpt_fr TEXT NOT NULL DEFAULT '', excerpt_en TEXT,
  body_fr TEXT NOT NULL DEFAULT '', body_en TEXT,
  author TEXT NOT NULL DEFAULT '', image_path TEXT, image_url TEXT,
  read_time TEXT NOT NULL DEFAULT '2 min',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  gallery TEXT NOT NULL DEFAULT '[]',
  view_count INTEGER DEFAULT 0, comment_count INTEGER DEFAULT 0,
  author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now')),
  published_at TEXT, is_deleted INTEGER DEFAULT 0
);
INSERT INTO articles_new
SELECT id, slug,
  CASE WHEN section IN ('economie', 'environnement', 'societe', 'productions') THEN 'actualites' ELSE section END,
  title_fr, title_en, excerpt_fr, excerpt_en, body_fr, body_en, author,
  image_path, image_url, read_time, status, gallery, view_count, comment_count,
  author_id, created_at, updated_at, published_at, is_deleted
FROM articles;

CREATE TABLE article_comments_backup AS
SELECT id, article_id, parent_comment_id, author_id, author_name, author_email,
  content, status, like_count, created_at, updated_at, is_deleted FROM article_comments;
DROP TRIGGER IF EXISTS trg_comments_insert_count;
DROP TRIGGER IF EXISTS trg_comments_delete_count;
DROP TABLE article_comments;
DROP TABLE articles;
ALTER TABLE articles_new RENAME TO articles;
CREATE INDEX idx_articles_status ON articles(status);
CREATE INDEX idx_articles_published_at ON articles(published_at DESC);
CREATE INDEX idx_articles_section_status_date ON articles(section, status, published_at DESC);

CREATE TABLE article_comments (
  id TEXT PRIMARY KEY,
  article_id TEXT NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  parent_comment_id TEXT REFERENCES article_comments(id) ON DELETE CASCADE,
  author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL, author_email TEXT NOT NULL,
  content TEXT NOT NULL CHECK (length(content) > 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  like_count INTEGER DEFAULT 0 CHECK (like_count >= 0),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  is_deleted INTEGER DEFAULT 0
);
INSERT INTO article_comments (id, article_id, parent_comment_id, author_id, author_name, author_email,
  content, status, like_count, created_at, updated_at, is_deleted)
SELECT id, article_id, parent_comment_id, author_id, author_name, author_email,
  content, status, like_count, created_at, updated_at, is_deleted FROM article_comments_backup;
DROP TABLE article_comments_backup;
CREATE INDEX idx_comments_article ON article_comments(article_id);
CREATE INDEX idx_comments_created_at ON article_comments(created_at DESC);
CREATE TRIGGER trg_comments_insert_count AFTER INSERT ON article_comments
WHEN NEW.is_deleted = 0 BEGIN
  UPDATE articles SET comment_count = comment_count + 1
  WHERE id = NEW.article_id AND is_deleted = 0;
END;
CREATE TRIGGER trg_comments_delete_count AFTER DELETE ON article_comments
WHEN OLD.is_deleted = 0 BEGIN
  UPDATE articles SET comment_count = CASE WHEN comment_count > 0 THEN comment_count - 1 ELSE 0 END
  WHERE id = OLD.article_id AND is_deleted = 0;
END;
