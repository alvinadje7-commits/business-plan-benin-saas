import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['src/lib/azule-engine/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/lib/azule-engine/**/*.ts'],
      exclude: ['**/*.spec.ts', '**/__tests__/**'],
    },
  },
});
