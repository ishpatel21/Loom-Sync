/**
 * Pure WebSocket relay — no Yjs state kept on the server.
 *
 * Why a dumb relay is sufficient here:
 *   - Clients persist CRDT state locally in SQLite (WASM).
 *   - On connect, a client sends Yjs sync-step-1 (its state vector).
 *   - The relay fans that out to peers, who reply with sync-step-2 (missing ops).
 *   - The new client merges those ops. No server-side Y.Doc needed.
 */

import { WebSocketServer, WebSocket } from 'ws';
import { IncomingMessage } from 'http';
import { validateRoom } from './utils';

const port  = Number(process.env.PORT) || 1234;
const wss   = new WebSocketServer({ port });
const rooms = new Map<string, Set<WebSocket>>();

wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
  const roomId = new URL(req.url ?? '/', `ws://localhost:${port}`).pathname.slice(1);

  if (!validateRoom(roomId)) {
    ws.close(1008, 'Invalid room');
    return;
  }

  if (!rooms.has(roomId)) rooms.set(roomId, new Set());
  const room = rooms.get(roomId)!;
  room.add(ws);

  console.log(`[${roomId}] + client  (${room.size} in room)`);

  ws.on('message', (data: Buffer) => {
    for (const peer of room) {
      if (peer !== ws && peer.readyState === WebSocket.OPEN) {
        peer.send(data);
      }
    }
  });

  ws.on('close', () => {
    room.delete(ws);
    if (room.size === 0) rooms.delete(roomId);
    console.log(`[${roomId}] - client  (${room.size} in room)`);
  });

  ws.on('error', (err: Error) => console.error(`[${roomId}] error:`, err.message));
});

console.log(`Loom-Sync relay →  ws://localhost:${port}`);
