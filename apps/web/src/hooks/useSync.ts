import { useEffect, useRef, useState } from 'react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';

export function useSync(roomId: string) {
  // Y.Doc is initialised once and stays stable for the component lifetime.
  // It is never null, so callers don't need null checks.
  const docRef = useRef(new Y.Doc());

  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const doc = docRef.current;
    const serverUrl = import.meta.env.VITE_SYNC_SERVER_URL ?? 'ws://localhost:1234';
    const provider = new WebsocketProvider(serverUrl, roomId, doc);

    provider.on('status', ({ status }: { status: string }) => {
      setConnected(status === 'connected');
    });

    return () => {
      provider.destroy();
      setConnected(false);
    };
  }, [roomId]);

  return { doc: docRef.current, connected };
}
