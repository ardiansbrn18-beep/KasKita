import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  build: { target: 'es2020', sourcemap: true, chunkSizeWarningLimit: 1200 },
  test: { environment: 'node', include: ['tests/unit/**/*.test.js'] },
});
