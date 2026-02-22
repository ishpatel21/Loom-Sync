# Loom-Sync: Local-First Productivity Engine 🚀

A high-performance, privacy-centric productivity tool built on a **Local-First** architecture. By treating the browser as the primary source of truth, Loom-Sync provides zero-latency interactions, robust offline capabilities, and seamless multi-device synchronization.

![App Demo](/docs/images/app-demo.png)

---

### 🏗️ The Architecture

Loom-Sync moves away from the traditional "Request-Response" model. It uses a triple-layered persistence and sync strategy:

1.  **State Layer (CRDTs):** Uses **Yjs** (Conflict-free Replicated Data Types) to manage shared state. This ensures that concurrent edits from different devices merge mathematically without data loss or "last-write-wins" overwrites.
2.  **Storage Layer (SQLite WASM):** Instead of fragile Key-Value stores, we use a full **SQLite database** compiled to WebAssembly. This allows for relational data integrity and complex querying (via FTS5) directly in the browser.
3.  **Transport Layer (WebSockets):** A lightweight Node.js relay server broadcasts binary deltas between clients, ensuring real-time updates when online.

---

### 🛠️ Tech Stack

- **Frontend:** React + TypeScript + Vite
- **Database:** SQLite (WASM) + Web Workers
- **CRDT Logic:** Yjs
- **Sync:** WebSockets (y-websocket)
- **Monorepo Management:** NPM Workspaces

---

### ✨ Key Engineering Features

#### 1. Offline-First Resilience
The engine is designed to function indefinitely without an internet connection. Changes are committed to a local SQLite `BLOB` journal. Upon reconnection, the engine performs a "State Vector" handshake to sync only the missing deltas since the last session.

#### 2. Main-Thread Performance
To ensure a consistent 120 FPS UI, the SQLite database operations are offloaded to a **Web Worker**. Heavy I/O and serialization tasks never block the user's interactions.

#### 3. Binary Delta Syncing
Instead of sending massive JSON payloads, the engine communicates using optimized binary updates. This drastically reduces bandwidth and improves sync speed on low-bandwidth mobile connections.

---

### 🚀 Getting Started

#### Prerequisites
```bash
- Node.js (v18+)
- npm
```
#### Installation
```bash
# 1. Install new deps (ws, tsx, @loom-sync/core symlink)
npm install

# Terminal 1 — signaling relay
npm run dev:server

# Terminal 2 — web app
npm run dev:web
Open http://localhost:5173 in two tabs — type in one and watch it appear in the other in real time. Reload either tab and your text is restored from SQLite
```

---

### 🧪 Testing the Engine
The "Split-Brain" Conflict Test
Open the app in two separate browser windows.

Disconnect your internet (or toggle "Offline" in DevTools).

Edit the same task title in both windows while offline.

Reconnect the internet.

Observation: The engine will automatically resolve the conflict and converge both windows to the same state without a page refresh.

---

### 📈 Roadmap
[ ] Full-Text Search: Implement SQLite FTS5 for sub-millisecond local search.

[ ] End-to-End Encryption: Encrypt Yjs binary updates before they hit the relay server.

[ ] Binary Snapshots: Periodic compaction of SQLite blobs to optimize storage.
