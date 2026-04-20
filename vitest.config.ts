import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    exclude: ['**/node_modules/**', '**/tests/e2e/**'],
    coverage: {
      thresholds: {
        statements: 70,
        branches: 70,
        functions: 70,
        lines: 70,
      },
      exclude: [
        'eslint.config.mjs',
        'next-env.d.ts',
        'vitest.config.ts',
        'next.config.ts',
        'postcss.config.mjs',
        'tailwind.config.ts',
        '.next/**',
        'node_modules/**',
        'tests/e2e/todo-journeys.spec.ts',
        'playwright.config.ts'
      ],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
