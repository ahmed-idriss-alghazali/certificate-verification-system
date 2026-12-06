const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Optional SQLite store (only used by the legacy migration/seed scripts).
// The running application uses SharePoint Excel or the local demo store.
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../data/verify.db');

// Ensure directory exists
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS certificate_sequences (
      year     INTEGER PRIMARY KEY,
      last_seq INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS users (
      id            TEXT PRIMARY KEY,
      full_name     TEXT NOT NULL,
      email         TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role          TEXT NOT NULL CHECK(role IN ('super_admin','training_officer')),
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS training_programs (
      id             TEXT PRIMARY KEY,
      program_name   TEXT NOT NULL,
      description    TEXT,
      duration_hours INTEGER NOT NULL DEFAULT 0,
      active         INTEGER NOT NULL DEFAULT 1,
      created_at     TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS trainees (
      id          TEXT PRIMARY KEY,
      full_name   TEXT NOT NULL,
      employee_id TEXT,
      national_id TEXT,
      email       TEXT,
      department  TEXT,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id                  TEXT PRIMARY KEY,
      certificate_number  TEXT NOT NULL UNIQUE,
      trainee_id          TEXT NOT NULL REFERENCES trainees(id),
      training_program_id TEXT NOT NULL REFERENCES training_programs(id),
      issue_date          TEXT NOT NULL,
      expiry_date         TEXT,
      certificate_hash    TEXT NOT NULL,
      qr_code_url         TEXT,
      status              TEXT NOT NULL DEFAULT 'valid'
                            CHECK(status IN ('valid','revoked','expired','suspended')),
      created_by          TEXT NOT NULL REFERENCES users(id),
      created_at          TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_certs_number  ON certificates(certificate_number);
    CREATE INDEX IF NOT EXISTS idx_certs_status  ON certificates(status);
    CREATE INDEX IF NOT EXISTS idx_certs_trainee ON certificates(trainee_id);

    CREATE TABLE IF NOT EXISTS verification_log (
      id                 TEXT PRIMARY KEY,
      certificate_id     TEXT REFERENCES certificates(id),
      certificate_number TEXT,
      ip_address         TEXT,
      user_agent         TEXT,
      verification_time  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_verlog_time ON verification_log(verification_time);
  `);
}

/**
 * Adapter: run a SELECT query and return all rows
 */
function query(sql, params = []) {
  const d = getDb();
  // Detect statement type
  const trimmed = sql.trim().toUpperCase();
  if (trimmed.startsWith('SELECT') || trimmed.startsWith('WITH')) {
    const rows = d.prepare(sql).all(...params);
    return { rows };
  }
  const info = d.prepare(sql).run(...params);
  return { rows: [], rowCount: info.changes, lastInsertRowid: info.lastInsertRowid };
}

/**
 * Run multiple statements (for migrations)
 */
function exec(sql) {
  getDb().exec(sql);
}

/**
 * Atomic sequence increment (replaces PostgreSQL upsert)
 */
function nextCertSequence(year) {
  const d = getDb();
  const upsert = d.transaction(() => {
    d.prepare(
      `INSERT INTO certificate_sequences(year, last_seq) VALUES(?,1)
       ON CONFLICT(year) DO UPDATE SET last_seq = last_seq + 1`
    ).run(year);
    return d.prepare('SELECT last_seq FROM certificate_sequences WHERE year=?').get(year).last_seq;
  });
  return upsert();
}

module.exports = { query, exec, getDb, nextCertSequence };
