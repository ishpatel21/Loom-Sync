/**
 * schema.ts
 *
 * Exports the SQLite schema as a TypeScript string so sqlite-worker.ts
 * can import it without relying on Vite's ?raw query (which would make
 * the core package depend on a bundler-specific feature).
 *
 * Keep this in sync with schema.sql (the .sql file is the source of truth
 * for documentation; this string is what actually runs at runtime).
 */
export const SCHEMA_SQL = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS documents (
  id         TEXT    PRIMARY KEY,
  title      TEXT    NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS crdt_snapshots (
  doc_id   TEXT    NOT NULL PRIMARY KEY,
  snapshot TEXT    NOT NULL,
  saved_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sync_queue (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  doc_id      TEXT    NOT NULL,
  update_blob TEXT    NOT NULL,
  queued_at   INTEGER NOT NULL
);
`;
