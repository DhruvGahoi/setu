import Database from 'better-sqlite3';
import { homedir } from 'os';
import { join } from 'path';
import { mkdirSync } from 'fs';

const DATA_DIR = join(homedir(), '.local', 'share', 'setu');
const DB_PATH = join(DATA_DIR, 'setu.db');

function getDb() {
  mkdirSync(DATA_DIR, { recursive: true });
  const db = new Database(DB_PATH);

  db.exec(`
    CREATE TABLE IF NOT EXISTS links (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      original_url TEXT NOT NULL,
      short_code   TEXT UNIQUE NOT NULL,
      created_at   TEXT DEFAULT (datetime('now')),
      expires_at   TEXT,
      scheduled_at TEXT,
      is_active    INTEGER DEFAULT 1
    )
  `);

  return db;
}

const db = getDb();

export function insertLink({ original_url, short_code, expires_at, scheduled_at }) {
  const stmt = db.prepare(`
    INSERT INTO links (original_url, short_code, expires_at, scheduled_at)
    VALUES (@original_url, @short_code, @expires_at, @scheduled_at)
  `);
  const result = stmt.run({ original_url, short_code, expires_at, scheduled_at });
  return result.lastInsertRowid;
}

export function getLinkByCode(short_code) {
  const stmt = db.prepare('SELECT * FROM links WHERE short_code = ?');
  return stmt.get(short_code);
}

export function codeExists(short_code) {
  const stmt = db.prepare('SELECT 1 FROM links WHERE short_code = ?');
  return !!stmt.get(short_code);
}

export function isExpired(link) {
  if (!link.expires_at) return false;
  return new Date(link.expires_at + 'Z') < new Date();
}

export function isScheduled(link) {
  if (!link.scheduled_at) return false;
  return new Date(link.scheduled_at + 'Z') > new Date();
}
