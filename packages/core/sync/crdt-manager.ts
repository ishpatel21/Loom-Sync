/**
 * crdt-manager.ts
 *
 * Initialises and manages Yjs documents.
 * Each document represents one collaborative room/session.
 */

import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';

export type CrdtManager = {
  doc: Y.Doc;
  provider: WebsocketProvider;
  destroy: () => void;
};

const SYNC_SERVER_URL =
  typeof process !== 'undefined'
    ? process.env['VITE_SYNC_SERVER_URL'] ?? 'ws://localhost:1234'
    : 'ws://localhost:1234';

/**
 * Creates a new Yjs document and connects it to the
 * WebSocket signaling server for the given room.
 */
export function createCrdtManager(roomId: string): CrdtManager {
  const doc = new Y.Doc();
  const provider = new WebsocketProvider(SYNC_SERVER_URL, roomId, doc);

  provider.on('status', ({ status }: { status: string }) => {
    console.log(`[crdt] room=${roomId} status=${status}`);
  });

  return {
    doc,
    provider,
    destroy() {
      provider.destroy();
      doc.destroy();
    },
  };
}

/**
 * Encodes the current Yjs document state as a Uint8Array
 * suitable for persisting in SQLite.
 */
export function encodeSnapshot(doc: Y.Doc): Uint8Array {
  return Y.encodeStateAsUpdate(doc);
}

/**
 * Restores a Yjs document from a previously saved snapshot blob.
 */
export function applySnapshot(doc: Y.Doc, snapshot: Uint8Array): void {
  Y.applyUpdate(doc, snapshot);
}
