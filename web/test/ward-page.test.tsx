// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render, cleanup } from '@testing-library/react';
import { WardYourAgentPage } from '../src/pages/ward-your-agent';
import { HOOK_FILE, HOOK_JSON } from '../src/ward/snippets';

afterEach(cleanup);

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const instructions = readFileSync(
  join(repoRoot, 'power/graveward/dev.kiro/INSTRUCTIONS.md'),
  'utf8'
).replace(/\s+/g, ' ');

describe('R2-1w: the Ward page says what the Power really installs', () => {
  const text = () => document.body.textContent!.replace(/\s+/g, ' ');

  it('the Power guide itself says it installs no hook (so this test guards the premise)', () => {
    expect(instructions).toContain('gives you the MCP tools and the skill');
    expect(instructions).toContain('does not install a hook by itself');
  });

  it('never claims the Power installs or bundles the hook', () => {
    render(<WardYourAgentPage />);
    expect(text()).not.toMatch(/bundles (the MCP server, )?(the guard hook|everything)/i);
    expect(text()).not.toMatch(/Power[^.]*\b(installs|includes|bundles) the (guard )?hook/i);
    expect(text()).not.toMatch(/three manual steps give the same result/i);
  });

  it('says the Power gives MCP + skill + steering, and the hook is added separately', () => {
    render(<WardYourAgentPage />);
    expect(text()).toMatch(/Power[^.]*MCP (tools|server)[^.]*skill[^.]*steering/i);
    expect(text()).toMatch(/does not install (the|a) hook/i);
    expect(text()).toMatch(/add the (guard )?hook yourself/i);
  });

  it('shows the hook file and JSON on the same page', () => {
    render(<WardYourAgentPage />);
    expect(text()).toContain(HOOK_FILE);
    const codes = [...document.querySelectorAll('pre, code')].map((n) => n.textContent);
    expect(codes.some((c) => c?.replace(/\s+/g, '') === HOOK_JSON.replace(/\s+/g, ''))).toBe(true);
  });
});
