import { useEffect, useRef, useState } from 'react';
import { useSync } from './hooks/useSync';
import { useSqlite } from './hooks/useSqlite';
import { loadSnapshot, enableAutoPersist } from '@loom-sync/core/sync/persistence';
import './App.css';

const ROOM_ID = 'loom-sync-demo';
const DOC_ID  = 'shared-note';

export default function App() {
  const { doc, connected }     = useSync(ROOM_ID);
  const { db, ready: dbReady } = useSqlite();
  const [text, setText]        = useState('');
  const bootstrapped           = useRef(false);

  // ── Step 1: load persisted snapshot into Yjs once SQLite is ready ──
  useEffect(() => {
    if (!dbReady || !db || bootstrapped.current) return;
    bootstrapped.current = true;

    loadSnapshot(db, DOC_ID, doc)
      .then(() => setText(doc.getText('content').toString()))
      .catch(console.error);
  }, [dbReady, db, doc]);

  // ── Step 2: observe Yjs changes + auto-persist to SQLite ───────────
  useEffect(() => {
    if (!dbReady || !db) return;

    const yText    = doc.getText('content');
    const onUpdate = () => setText(yText.toString());

    yText.observe(onUpdate);
    const stopPersist = enableAutoPersist(db, DOC_ID, doc);

    return () => {
      yText.unobserve(onUpdate);
      stopPersist();
    };
  }, [dbReady, db, doc]);

  // ── Textarea handler ────────────────────────────────────────────────
  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    // Full-replace is intentional for this demo.
    // A production editor would use TipTap/CodeMirror + their Yjs bindings
    // to apply targeted insert/delete ops and preserve cursor position.
    const yText = doc.getText('content');
    doc.transact(() => {
      yText.delete(0, yText.length);
      yText.insert(0, e.target.value);
    });
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Loom-Sync</h1>
        <div className="status-bar">
          <span className={`dot ${connected ? 'green' : 'red'}`} />
          {connected ? 'WebSocket connected' : 'WebSocket offline'}
          <span className="sep">·</span>
          <span className={`dot ${dbReady ? 'green' : 'amber'}`} />
          {dbReady ? 'SQLite ready' : 'SQLite loading…'}
        </div>
      </header>

      <main className="app-main">
        <textarea
          className="editor"
          value={text}
          onChange={handleChange}
          disabled={!dbReady}
          placeholder={
            dbReady
              ? 'Start typing — syncs across tabs in real time…'
              : 'Initialising SQLite…'
          }
          spellCheck={false}
        />
      </main>

      <footer className="app-footer">
        Open in another tab to see live sync · Changes persist across reloads via SQLite (WASM)
      </footer>
    </div>
  );
}
