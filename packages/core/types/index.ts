/**
 * Shared TypeScript interfaces for Loom-Sync.
 * Import from '@loom-sync/core/types' in both web and server packages.
 */

// ──────────────────────────────────────────────
// Document model
// ──────────────────────────────────────────────

export interface Document {
  id: string;
  title: string;
  createdAt: number; // Unix epoch ms
  updatedAt: number;
}

// ──────────────────────────────────────────────
// Sync / WebSocket messages
// ──────────────────────────────────────────────

export type SyncMessageType = 'sync' | 'awareness' | 'auth' | 'error';

export interface SyncMessage {
  type: SyncMessageType;
  roomId: string;
  payload?: unknown;
}

// ──────────────────────────────────────────────
// Worker <-> main-thread protocol
// ──────────────────────────────────────────────

export type WorkerRequestType = 'exec' | 'close';
export type WorkerResponseType = 'ready' | 'result' | 'error' | 'closed';

export interface WorkerRequest {
  type: WorkerRequestType;
  payload?: unknown;
}

export interface WorkerResponse {
  type: WorkerResponseType;
  payload?: unknown;
}
