/**
 * persistence.ts
 *
 * Bridge between the Yjs CRDT layer and SQLite.
 *   loadSnapshot     — restore a Yjs doc from SQLite on startup
 *   saveSnapshot     — persist current Yjs state to SQLite
 *   enableAutoPersist — auto-save on every Yjs update
 */

import * as Y from 'yjs';
import { encodeSnapshot, applySnapshot } from './crdt-manager';

export type SqliteWorkerProxy = {
  exec: (sql: string) => Promise<unknown[]>;
};

// ── Encoding helpers (browser-native, no Node.js Buffer) ───────

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToUint8(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// ──────────────────────────────────────────────────────────────

/**
 * Load a stored snapshot into the Yjs doc.
 * Call this before the WebSocket provider connects for fastest startup.
 */
export async function loadSnapshot(
  db: SqliteWorkerProxy,
  docId: string,
  ydoc: Y.Doc,
): Promise<void> {
  const rows = await db.exec(
    `SELECT snapshot FROM crdt_snapshots WHERE doc_id = '${docId}' LIMIT 1`,
  ) as Array<{ snapshot: string }>;

  if (rows.length > 0 && rows[0].snapshot) {
    applySnapshot(ydoc, base64ToUint8(rows[0].snapshot));
  }
}

/**
 * Persist the current Yjs document state to SQLite (upsert).
 */
export async function saveSnapshot(
  db: SqliteWorkerProxy,
  docId: string,
  ydoc: Y.Doc,
): Promise<void> {
  const b64 = uint8ToBase64(encodeSnapshot(ydoc));
  const now = Date.now();

  await db.exec(`
    INSERT INTO crdt_snapshots (doc_id, snapshot, saved_at)
    VALUES ('${docId}', '${b64}', ${now})
    ON CONFLICT(doc_id) DO UPDATE
      SET snapshot = excluded.snapshot,
          saved_at = excluded.saved_at
  `);
}

/**
 * Register a Yjs observer that auto-saves on every update.
 * Returns a cleanup function — call it on unmount.
 */
export function enableAutoPersist(
  db: SqliteWorkerProxy,
  docId: string,
  ydoc: Y.Doc,
): () => void {
  const handler = () => saveSnapshot(db, docId, ydoc).catch(console.error);
  ydoc.on('update', handler);
  return () => ydoc.off('update', handler);
}
