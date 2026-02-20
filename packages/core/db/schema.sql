-- schema.sql
-- Initial database schema for Loom-Sync.
-- Applied once on worker startup; all statements use IF NOT EXISTS (idempotent).

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- ── Documents ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS documents (
  id         TEXT    PRIMARY KEY,           -- UUID v4
  title      TEXT    NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,              -- Unix epoch ms
  updated_at INTEGER NOT NULL
);

-- ── Yjs CRDT snapshots ─────────────────────────────────────────
-- Stores the full Yjs document state as base64(Y.encodeStateAsUpdate(doc)).
-- TEXT column avoids BLOB encoding complexity across sqlite-wasm versions.
CREATE TABLE IF NOT EXISTS crdt_snapshots (
  doc_id   TEXT    NOT NULL PRIMARY KEY,
  snapshot TEXT    NOT NULL,
  saved_at INTEGER NOT NULL
);

-- ── Pending sync queue (offline support) ───────────────────────
CREATE TABLE IF NOT EXISTS sync_queue (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  doc_id      TEXT    NOT NULL,
  update_blob TEXT    NOT NULL,             -- base64-encoded Yjs update
  queued_at   INTEGER NOT NULL
);
