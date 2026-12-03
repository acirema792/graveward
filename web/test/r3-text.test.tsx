// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { PRECEDENCE } from '../src/results/precedence';
import { WardYourAgentPage } from '../src/pages/ward-your-agent';

afterEach(cleanup);

describe('R3-4w: the rules and the Ward page say what the guard really does', () => {
  it('the ZOMBIE rule promises a fixed version only when one exists', () => {
    const zombie = PRECEDENCE.find((r) => r.verdict === 'ZOMBIE')!;
    expect(zombie.when).toContain(
      'has known vulnerabilities (with the fixed version when one exists)'
    );
    expect(zombie.when).not.toMatch(/vulnerabilities with a fix/);
  });

  it('the Ward page documents GRAVEWARD_FAIL_CLOSED=1 right after the hook JSON', () => {
    render(<WardYourAgentPage />);
    const hook = [...document.querySelectorAll('pre')].find((p) =>
      p.textContent?.includes('PreToolUse')
    )!;
    expect(hook).toBeTruthy();
    const section = hook.closest('.snippet') ?? hook.parentElement!;
    const after = section.nextElementSibling!;
    expect(after.textContent).toContain('GRAVEWARD_FAIL_CLOSED=1');
    expect(after.textContent).toMatch(/blocks packages that could not be verified/);
  });
});
