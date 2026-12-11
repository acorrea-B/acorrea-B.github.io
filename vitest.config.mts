import path from 'node:path';

import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Component tests import the same @ alias as the app (see tsconfig paths).
  resolve: { alias: { '@': path.resolve(import.meta.dirname) } },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['lib/**/*.test.{ts,tsx}', 'components/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['lib/**/*.{ts,tsx}', 'components/**/*.{ts,tsx}'],
      exclude: ['**/*.test.{ts,tsx}'],
      // Coverage ratchet: start high and only raise, never lower to pass a PR.
      thresholds: { statements: 90, branches: 85, functions: 90, lines: 90 },
    },
  },
});
