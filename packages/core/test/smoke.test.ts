import { describe, it, expect } from 'vitest';

describe('Smoke test', () => {
  it('should pass trivial assertion', () => {
    expect(true).toBe(true);
  });

  it('should handle basic math', () => {
    expect(1 + 1).toBe(2);
  });
});
