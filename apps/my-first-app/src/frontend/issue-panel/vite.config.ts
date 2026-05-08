import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // CRITICAL: Required for Forge to serve static files correctly
  build: {
    outDir: '../../../static/issue-panel',
    emptyOutDir: true,
  },
});
