import { useEffect, useRef, useState } from 'react';
import { WorkerProxy } from '@loom-sync/core/db/worker-proxy';

export function useSqlite() {
  const proxyRef = useRef<WorkerProxy | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Vite bundles this path as a dedicated worker chunk at build time.
    const worker = new Worker(
      new URL('../workers/sqlite.worker.ts', import.meta.url),
      { type: 'module' },
    );

    const proxy = new WorkerProxy(worker);
    proxyRef.current = proxy;

    proxy.ready
      .then(() => setReady(true))
      .catch((err: unknown) => console.error('[useSqlite] SQLite init failed:', err));

    return () => {
      proxy.close();
      proxyRef.current = null;
      setReady(false);
    };
  }, []);

  // proxyRef.current is always set before setReady(true) fires,
  // so consumers see a non-null db whenever ready === true.
  return { db: proxyRef.current, ready };
}
