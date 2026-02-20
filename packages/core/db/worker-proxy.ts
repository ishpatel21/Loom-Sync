/**
 * worker-proxy.ts
 *
 * Converts the SQLite Web Worker's postMessage/onmessage protocol into a
 * simple Promise-based exec() interface — callers never touch postMessage.
 *
 * Protocol contract (must match sqlite-worker.ts):
 *   request : { type: 'exec' | 'close', id: number, payload?: unknown }
 *   response: { type: 'result' | 'error' | 'closed' | 'ready', id?: number, payload?: unknown }
 */

type PendingCall = {
  resolve: (rows: unknown[]) => void;
  reject: (err: Error) => void;
};

type WorkerMsg = { id?: number; type: string; payload?: unknown };

export class WorkerProxy {
  private worker: Worker;
  private pending = new Map<number, PendingCall>();
  private nextId = 0;

  /** Resolves once the worker has finished initialising SQLite. */
  readonly ready: Promise<void>;

  constructor(worker: Worker) {
    this.worker = worker;

    // Wait for the one-time 'ready' (or init-level 'error') message.
    this.ready = new Promise<void>((resolve, reject) => {
      const onInit = (e: MessageEvent<WorkerMsg>) => {
        if (e.data.type === 'ready') {
          this.worker.removeEventListener('message', onInit);
          resolve();
        } else if (e.data.type === 'error' && e.data.id === undefined) {
          // Top-level init failure — no id means it came from init(), not a request.
          this.worker.removeEventListener('message', onInit);
          reject(new Error(String(e.data.payload)));
        }
      };
      this.worker.addEventListener('message', onInit);
    });

    // Route all subsequent responses (those carrying an id) to their callers.
    this.worker.addEventListener('message', (e: MessageEvent<WorkerMsg>) => {
      const { id, type, payload } = e.data;
      if (id === undefined) return; // init-phase message, handled above
      const call = this.pending.get(id);
      if (!call) return;
      this.pending.delete(id);
      if (type === 'error') {
        call.reject(new Error(String(payload)));
      } else {
        call.resolve((payload ?? []) as unknown[]);
      }
    });
  }

  /** Run a SQL statement in the worker and return the result rows. */
  exec(sql: string): Promise<unknown[]> {
    return new Promise<unknown[]>((resolve, reject) => {
      const id = ++this.nextId;
      this.pending.set(id, { resolve, reject });
      this.worker.postMessage({ type: 'exec', id, payload: sql });
    });
  }

  /** Gracefully shut down the worker. */
  close(): void {
    this.worker.postMessage({ type: 'close' });
    // Give the worker a moment to flush before force-terminating.
    setTimeout(() => this.worker.terminate(), 300);
  }
}
