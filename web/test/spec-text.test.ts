import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const spec = (f: string) =>
  readFileSync(join(repoRoot, '.kiro/specs/graveward-web', f), 'utf8').replace(/\s+/g, ' ');

describe('R2-11w: the web spec describes the approved sample behaviour', () => {
  it('design.md: a sample click loads and starts the Dig; typing or pasting still waits for Dig', () => {
    const design = spec('design.md');
    expect(design).not.toMatch(/never auto-starts the Dig/i);
    expect(design).toMatch(/sample click loads the sample and starts the Dig/i);
    expect(design).toMatch(/typing or pasting still waits for (the )?Dig/i);
  });

  it('requirements.md 7.2: editable before the Dig only applies to typed or pasted input', () => {
    const req = spec('requirements.md');
    expect(req).not.toMatch(/SHALL remain fully editable before the Dig is triggered/);
    expect(req).toMatch(
      /WHEN a sample is clicked, the WebApp SHALL fill the input box[^.]*start the Dig/
    );
    expect(req).toMatch(/typed or pasted[^.]*SHALL NOT start the Dig until the user triggers it/);
  });

  it('Property 14 is not titled "stays inert until activated" in spec or test', () => {
    const test = readFileSync(join(repoRoot, 'web/test/components.test.tsx'), 'utf8');
    for (const text of [spec('design.md'), spec('tasks.md'), test])
      expect(text).not.toMatch(/Sample data stays inert until activated/);
  });
});
