import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Chunk splitting is for the browser bundle only; the prerender
        // (SSR) build leaves dependencies external.
        manualChunks: isSsrBuild ? undefined : {
          // Three.js + R3F are heavy (~700KB) — isolate so they don't block main bundle
          'three-vendor': ['three', '@react-three/fiber', '@react-three/drei'],
          // GSAP in its own chunk
          'gsap-vendor': ['gsap'],
          // React core
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
    // Warn at 400KB, error at 600KB per chunk
    chunkSizeWarningLimit: 600,
  },
}))
