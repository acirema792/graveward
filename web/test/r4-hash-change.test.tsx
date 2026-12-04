// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor, act } from '@testing-library/react';
import { GraveyardPage } from '../src/pages/graveyard';
import type { EngineRunner } from '../src/engine';
import { result } from './generators';

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});

/** The "N packages examined" line of a finished verdict (the digging progress text is not it). */
const banner = () => document.querySelector('.banner-total')?.textContent ?? null;
const hashOf = (input: string) => '#input=' + encodeURIComponent(input);

/** A shared link or the back/forward buttons: the hash changes and the browser says so. */
function navigateTo(input: string) {
  window.history.replaceState(null, '', hashOf(input));
  act(() => {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

describe('R4-W3: a changed #input= hash digs the new input and never shows the old results', () => {
  it('two hashes: results for the first input give way to a fresh dig of the second, and back', async () => {
    const dug: string[][] = [];
    let release: (() => void) | undefined;
    const engine: EngineRunner = async ({ specs, onProgress }) => {
      dug.push(specs.map((s) => s.name));
      if (specs[0].name === 'c') await new Promise<void>((r) => (release = r));
      return specs.map((s, i) => {
        onProgress(i + 1, specs.length);
        return result('ALIVE', s.name);
      });
    };
    render(<GraveyardPage deps={{ engine, fetch: () => Promise.reject(new Error('offline')) }} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'npm i a b' } });
    await waitFor(() =>
      expect((screen.getByRole('button', { name: 'Dig' }) as HTMLButtonElement).disabled).toBe(
        false
      )
    );
    fireEvent.click(screen.getByRole('button', { name: 'Dig' }));
    await waitFor(() => expect(banner()).toBe('2 packages examined'));

    // Second hash: the old results disappear at once, and the new input is dug.
    navigateTo('npm i c');
    expect(screen.queryByTestId('source-label')).toBeNull();
    expect(banner()).toBeNull();
    await waitFor(() => expect(dug).toEqual([['a', 'b'], ['c']]));
    expect(banner()).toBeNull(); // still digging
    release!();
    await waitFor(() => expect(banner()).toBe('1 package examined'));
    expect(window.location.hash).toBe(hashOf('npm i c'));

    // Back to the first hash.
    navigateTo('npm i a b');
    expect(banner()).toBeNull();
    await waitFor(() => expect(banner()).toBe('2 packages examined'));
    expect(dug).toEqual([['a', 'b'], ['c'], ['a', 'b']]);
  });

  it('a hash that arrives mid-dig cancels that dig and its late answer is ignored', async () => {
    const releases: Record<string, () => void> = {};
    const engine: EngineRunner = async ({ specs, onProgress }) => {
      await new Promise<void>((r) => (releases[specs[0].name] = r));
      return specs.map((s, i) => {
        onProgress(i + 1, specs.length);
        return result('ALIVE', s.name);
      });
    };
    render(<GraveyardPage deps={{ engine, fetch: () => Promise.reject(new Error('offline')) }} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'npm i a b' } });
    await waitFor(() =>
      expect((screen.getByRole('button', { name: 'Dig' }) as HTMLButtonElement).disabled).toBe(
        false
      )
    );
    fireEvent.click(screen.getByRole('button', { name: 'Dig' }));
    await waitFor(() => expect(releases.a).toBeTruthy());
    navigateTo('npm i c');
    await waitFor(() => expect(releases.c).toBeTruthy());
    await act(async () => releases.a());
    expect(banner()).toBeNull();
    await act(async () => releases.c());
    await waitFor(() => expect(banner()).toBe('1 package examined'));
  });

  it('a hash equal to the input already on screen changes nothing', async () => {
    let digs = 0;
    const engine: EngineRunner = async ({ specs, onProgress }) => {
      digs += 1;
      return specs.map((s, i) => {
        onProgress(i + 1, specs.length);
        return result('ALIVE', s.name);
      });
    };
    render(<GraveyardPage deps={{ engine, fetch: () => Promise.reject(new Error('offline')) }} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'npm i a b' } });
    await waitFor(() =>
      expect((screen.getByRole('button', { name: 'Dig' }) as HTMLButtonElement).disabled).toBe(
        false
      )
    );
    fireEvent.click(screen.getByRole('button', { name: 'Dig' }));
    await waitFor(() => expect(banner()).toBe('2 packages examined'));
    navigateTo('npm i a b');
    expect(banner()).toBe('2 packages examined');
    expect(digs).toBe(1);
  });
});
