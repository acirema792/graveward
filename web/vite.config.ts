/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site under /graveward/, so every asset URL carries that base.
export default defineConfig({
  base: '/graveward/',
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: false, target: 'es2022' },
  test: {
    include: ['test/**/*.test.{ts,tsx}'],
    environment: 'node',
  },
});
