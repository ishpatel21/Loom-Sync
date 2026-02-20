// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp",
    },
  },
  optimizeDeps: {
    // sqlite-wasm ships its own WASM loader — Vite's pre-bundler must not
    // rewrite it or the .wasm fetch paths will break at runtime.
    exclude: ['@sqlite.org/sqlite-wasm'],
  },
})