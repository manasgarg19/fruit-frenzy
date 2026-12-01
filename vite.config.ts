import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative base so the build works from file:// (Capacitor) and any sub-path.
  base: './',
  server: { host: true },
  build: {
    target: 'es2020',
    // Keep SVGs as real files: Phaser loads them by URL, and they cache well offline.
    assetsInlineLimit: (filePath: string) => (filePath.endsWith('.svg') ? false : undefined),
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        // Phaser is large (~1 MB) and rarely changes; keep it in its own cacheable chunk.
        manualChunks(id) {
          if (id.includes('node_modules/phaser')) return 'phaser';
          return undefined;
        },
      },
    },
  },
});
