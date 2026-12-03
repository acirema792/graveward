import { describe, it, expect } from 'vitest';
import { gatherFacts } from '../src/facts.js';
import { check } from '../src/engine.js';
import { FixtureDataSource } from '../src/sources/fixture.js';
import type { Spec } from '../src/types.js';

const spec: Spec = { rawSpec: 'nodemailer-pro', name: 'nodemailer-pro', source: 'command' };
const REGISTRY = 'https://registry.npmjs.org/nodemailer-pro';

describe('registry status in facts', () => {
  it('sets registryOk to false when the registry answers 404', async () => {
    const ds = new FixtureDataSource();
    ds.registerFixture(REGISTRY, 'NOT_FOUND');

    const facts = await gatherFacts(spec, ds);

    expect(facts.registryOk).toBe(false);
  });

  it('keeps registryOk true when the registry request fails, so the verdict is UNKNOWN', async () => {
    const ds = new FixtureDataSource(); // no registry fixture: the request errors

    const facts = await gatherFacts(spec, ds);

    expect(facts.registryOk).toBe(true);
    expect(facts.sourceErrors.some((e) => e.source === 'npm-registry')).toBe(true);
  });

  it('classifies a 404 package as PHANTOM and blocks it end to end', async () => {
    const ds = new FixtureDataSource();
    ds.registerFixture(REGISTRY, 'NOT_FOUND');

    const [result] = await check(['nodemailer-pro'], ds);

    expect(result.verdict).toBe('PHANTOM');
    expect(result.action).toBe('BLOCK');
  });

  it('does not block a package when the registry fails', async () => {
    const ds = new FixtureDataSource();

    const [result] = await check(['nodemailer-pro'], ds);

    expect(result.verdict).toBe('UNKNOWN');
    expect(result.action).toBe('ALLOW');
  });
});
