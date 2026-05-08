import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './', // CRITICAL: Required for Forge
  build: {
    outDir: '../../../static/issue-panel',
    emptyOutDir: true,
    rollupOptions: {
      external: ['@forge/react', '@forge/bridge', 'react'],
      output: {
        globals: {
          '@forge/react': 'ForgeReact',
          '@forge/bridge': 'ForgeBridge',
          'react': 'React',
        },
      },
    },
  },
});
