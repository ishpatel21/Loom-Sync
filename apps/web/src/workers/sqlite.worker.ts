/**
 * sqlite.worker.ts — Web-app entry point for the SQLite worker.
 *
 * Vite bundles this file as a separate worker chunk when useSqlite.ts
 * calls: new Worker(new URL('./workers/sqlite.worker.ts', import.meta.url))
 *
 * All logic lives in packages/core/db/sqlite-worker.ts.
 * Importing it here runs its module-level code (self.onmessage setup + init()).
 */
import '@loom-sync/core/db/sqlite-worker';
