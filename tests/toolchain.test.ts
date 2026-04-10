import { test, expect } from 'vitest';

/**
 * Smoke test: Verify Vitest test runner is wired correctly
 */
test('toolchain: vitest is configured and running', () => {
  expect(true).toBe(true);
});

/**
 * Smoke test: Verify basic arithmetic works in tests
 */
test('toolchain: basic test operations work', () => {
  const sum = 1 + 1;
  expect(sum).toBe(2);
});
