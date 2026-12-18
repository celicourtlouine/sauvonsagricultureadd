import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { constants, DatabaseSync } from 'node:sqlite';
import test from 'node:test';

const schema = readFileSync('schema_d1.sql', 'utf8').replace(
  "section TEXT NOT NULL DEFAULT 'actualites'\n    CHECK (section IN ('actualites', 'entretiens', 'explicatifs', 'portraits', 'economie', 'environnement', 'societe', 'productions', 'opinions', 'chroniques', 'reportages'))",
  "section TEXT NOT NULL DEFAULT 'economie'\n    CHECK (section IN ('economie', 'environnement', 'societe', 'productions', 'opinions', 'chroniques', 'reportages'))",
);
const migration = readFileSync('migrations/0001_article_sections.sql', 'utf8');

function setup() {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(schema);
  db.exec(`
    INSERT INTO articles (id, slug, section, title_fr, comment_count)
    VALUES ('a1', 'ancien', 'economie', 'Ancien', 0),
           ('a2', 'opinion', 'opinions', 'Opinion', 0);
    INSERT INTO article_comments (id, article_id, author_name, author_email, content)
    VALUES ('c1', 'a1', 'Un', 'one@example.test', 'Commentaire');
    INSERT INTO article_comments (id, article_id, parent_comment_id, author_name, author_email, content)
    VALUES ('c2', 'a1', 'c1', 'Deux', 'two@example.test', 'Réponse');
  `);
  return db;
}

test('preserves old article sections, comments and their triggers', () => {
  const db = setup();
  assert.throws(() => db.exec("INSERT INTO articles (id, slug, section, title_fr) VALUES ('before', 'before', 'entretiens', 'Avant')"), /CHECK constraint failed/);
  db.exec('BEGIN');
  db.exec(migration);
  db.exec('COMMIT');
  assert.equal(db.prepare("SELECT section FROM articles WHERE id = 'a1'").get().section, 'economie');
  assert.equal(db.prepare("SELECT section FROM articles WHERE id = 'a2'").get().section, 'opinions');
  assert.equal(db.prepare("SELECT comment_count FROM articles WHERE id = 'a1'").get().comment_count, 2);
  assert.equal(db.prepare("SELECT parent_comment_id FROM article_comments WHERE id = 'c2'").get().parent_comment_id, 'c1');
  assert.equal(db.prepare('PRAGMA foreign_key_check').all().length, 0);
  db.exec("DELETE FROM article_comments WHERE id = 'c2'");
  assert.equal(db.prepare("SELECT comment_count FROM articles WHERE id = 'a1'").get().comment_count, 1);
  db.exec("INSERT INTO articles (id, slug, section, title_fr) VALUES ('a3', 'entretien', 'entretiens', 'Entretien')");
  db.close();
});

test('aborts before modifying articles when another table references them', () => {
  const db = setup();
  db.exec('CREATE TABLE other_reference (article_id TEXT REFERENCES articles(id) ON DELETE CASCADE)');
  db.exec('BEGIN');
  assert.throws(() => db.exec(migration), /CHECK constraint failed/);
  db.exec('ROLLBACK');
  assert.equal(db.prepare("SELECT section FROM articles WHERE id = 'a1'").get().section, 'economie');
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM article_comments').get().count, 2);
  db.close();
});

test('migrates with D1-style restrictions on the internal Cloudflare table', () => {
  const db = setup();
  db.exec('CREATE TABLE _cf_KV (key TEXT PRIMARY KEY)');
  db.setAuthorizer((action, pragma, table) =>
    action === constants.SQLITE_PRAGMA && pragma === 'foreign_key_list' && table === '_cf_KV'
      ? constants.SQLITE_DENY
      : constants.SQLITE_OK,
  );
  try {
    db.exec('BEGIN');
    db.exec(migration);
    db.exec('COMMIT');
    const insert = db.prepare('INSERT INTO articles (id, slug, section, title_fr) VALUES (?, ?, ?, ?)');
    for (const section of ['actualites', 'entretiens', 'explicatifs', 'opinions', 'portraits', 'reportages']) {
      insert.run(section, section, section, section);
    }
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM article_comments').get().count, 2);
    assert.equal(db.prepare('PRAGMA foreign_key_check').all().length, 0);
  } finally {
    db.close();
  }
});
