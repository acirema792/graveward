import { describe, it, expect } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer } from '../src/server.js';
import { readManifest } from '../src/manifest.js';
import { sampleSource } from './samples.js';

const TOOL_NAME_PATTERN = /^[a-zA-Z][a-zA-Z0-9_]*$/;

async function connect() {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const server = createServer({
    dataSource: sampleSource(),
    workspaceRoot: process.cwd(),
    readManifest,
  });
  const client = new Client({ name: 'graveward-test', version: '1.0.0' });
  await server.connect(serverTransport);
  await client.connect(clientTransport);
  return { client, close: () => client.close() };
}

describe('graveward MCP server', () => {
  it('exposes exactly the three tools, with valid names', async () => {
    const { client, close } = await connect();
    try {
      const { tools } = await client.listTools();
      const names = tools.map((t) => t.name).sort();

      expect(names).toEqual([
        'graveward_check_packages',
        'graveward_scan_manifest',
        'graveward_suggest_replacement',
      ]);
      for (const name of names) {
        expect(name).toMatch(TOOL_NAME_PATTERN);
      }
    } finally {
      await close();
    }
  });

  it('describes every action a verdict can carry, including the CHANGELING WARN case', async () => {
    const { client, close } = await connect();
    try {
      const { tools } = await client.listTools();
      const check = tools.find((t) => t.name === 'graveward_check_packages');
      expect(check?.description).toMatch(/CHANGELING[^.;]*WARN[^.;]*download count/i);
    } finally {
      await close();
    }
  });

  it('reports invalid arguments as a tool error, not a protocol error', async () => {
    const { client, close } = await connect();
    try {
      const result = await client.callTool({
        name: 'graveward_check_packages',
        arguments: { specs: [] },
      });

      expect(result.isError).toBe(true);
      const first = (result.content as Array<{ text: string }>)[0];
      expect(first.text).toContain('Invalid arguments');
    } finally {
      await close();
    }
  });

  it('answers graveward_check_packages with text content', async () => {
    const { client, close } = await connect();
    try {
      const result = await client.callTool({
        name: 'graveward_check_packages',
        arguments: { specs: ['nodemailer-pro'] },
      });

      expect(result.isError).toBeFalsy();
      const first = (result.content as Array<{ type: string; text: string }>)[0];
      expect(first.type).toBe('text');
      expect(first.text).toContain('PHANTOM nodemailer-pro [BLOCK]');
    } finally {
      await close();
    }
  });

  it('answers graveward_suggest_replacement with the curated successor', async () => {
    const { client, close } = await connect();
    try {
      const result = await client.callTool({
        name: 'graveward_suggest_replacement',
        arguments: { name: 'request' },
      });

      const first = (result.content as Array<{ text: string }>)[0];
      expect(first.text).toContain('successor the built-in fetch (Node >= 18), or undici');
    } finally {
      await close();
    }
  });
});
