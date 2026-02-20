/**
 * sqlite-worker.ts
 *
 * Runs in a dedicated Web Worker so all SQLite I/O is off the main thread.
 *
 * Protocol  (must match worker-proxy.ts):
 *   receive : { type: 'exec' | 'close', id: number, payload?: unknown }
 *   reply   : { type: 'ready' | 'result' | 'error' | 'closed', id?: number, payload?: unknown }
 */

import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { SCHEMA_SQL } from './schema';

type SqliteOo1Db = {
  exec: (sql: string, opts?: object) => unknown;
  close: () => void;
};

let db: SqliteOo1Db | null = null;

function reply(id: number | undefined, type: string, payload?: unknown) {
  self.postMessage({ id, type, payload });
}

async function init() {
  // The published @sqlite.org/sqlite-wasm types declare 0 args; the runtime accepts options.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sqlite3 = await (sqlite3InitModule as any)({ print: console.log, printErr: console.error });

  // Prefer OPFS (persistent across sessions) when available; fall back to in-memory.
  const DbClass =
    typeof sqlite3.oo1.OpfsDb !== 'undefined' ? sqlite3.oo1.OpfsDb : sqlite3.oo1.DB;

  db = new DbClass('/loom-sync.db') as unknown as SqliteOo1Db;

  // Apply schema — every statement uses IF NOT EXISTS so this is idempotent.
  db.exec(SCHEMA_SQL);

  self.postMessage({ type: 'ready' });
}

self.onmessage = (event: MessageEvent<{ type: string; id?: number; payload?: unknown }>) => {
  const { type, id, payload } = event.data;

  if (type === 'exec') {
    if (!db) {
      reply(id, 'error', 'DB not initialised');
      return;
    }
    try {
      const result = db.exec(payload as string, { returnValue: 'resultRows', rowMode: 'object' });
      reply(id, 'result', result);
    } catch (err) {
      reply(id, 'error', String(err));
    }
  }

  if (type === 'close') {
    db?.close();
    db = null;
    reply(id, 'closed');
  }
};

init().catch((err) => self.postMessage({ type: 'error', payload: String(err) }));
