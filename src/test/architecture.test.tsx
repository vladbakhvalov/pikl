/**
 * Architecture tests — Medium Priority items 6-11
 *
 *  6. Shared AudioEngine context (single instance across Piano & PlayChordButton)
 *  7. downloadJson utility lives in shared/utils
 *  8. preferFlat helper extracted in noteUtils
 *  9. Named barrel exports (no `export *`)
 * 10. React.lazy for conditionally-rendered components
 * 11. Popover trigger is optional in controlled mode
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import fs from 'node:fs';
import path from 'node:path';

// ---------------------------------------------------------------------------
// 8 — preferFlat helper
// ---------------------------------------------------------------------------
describe('Item 8: preferFlat helper', () => {
  it('preferFlat is exported from noteUtils', async () => {
    const mod = await import('../features/chords/noteUtils');
    expect(mod).toHaveProperty('preferFlat');
    expect(typeof mod.preferFlat).toBe('function');
  });

  it('returns the flat option when one exists', async () => {
    const { preferFlat } = await import('../features/chords/noteUtils');
    expect(preferFlat(['C#', 'Db'])).toBe('Db');
    expect(preferFlat(['G#', 'Ab'])).toBe('Ab');
  });

  it('returns the first option when no flat exists', async () => {
    const { preferFlat } = await import('../features/chords/noteUtils');
    expect(preferFlat(['C'])).toBe('C');
    expect(preferFlat(['E'])).toBe('E');
  });
});

// ---------------------------------------------------------------------------
// 9 — No `export *` in barrel files
// ---------------------------------------------------------------------------
describe('Item 9: Named barrel exports', () => {
  const barrelFiles = [
    path.resolve(__dirname, '../features/audio/index.ts'),
    path.resolve(__dirname, '../features/piano/index.ts'),
  ];

  barrelFiles.forEach(filePath => {
    const relative = path.relative(path.resolve(__dirname, '..'), filePath);
    it(`${relative} uses named exports (no "export *")`, () => {
      const src = fs.readFileSync(filePath, 'utf-8');
      expect(src).not.toMatch(/export \*/);
    });
  });
});

// ---------------------------------------------------------------------------
// 7 — downloadJson shared utility
// ---------------------------------------------------------------------------
describe('Item 7: downloadJson utility', () => {
  it('is importable from shared/utils/downloadJson', async () => {
    const mod = await import('../shared/utils/downloadJson');
    expect(mod).toHaveProperty('downloadJson');
    expect(typeof mod.downloadJson).toBe('function');
  });

  it('creates and clicks a download link', async () => {
    const { downloadJson } = await import('../shared/utils/downloadJson');
    const revokeURL = vi.fn();
    const createURL = vi.fn(() => 'blob:test');
    vi.stubGlobal('URL', { createObjectURL: createURL, revokeObjectURL: revokeURL });

    const clickSpy = vi.fn();
    vi.spyOn(document, 'createElement').mockReturnValue({
      set href(_: string) { /* noop */ },
      set download(_: string) { /* noop */ },
      click: clickSpy,
    } as unknown as HTMLAnchorElement);

    downloadJson('{"a":1}', 'test.json');

    expect(createURL).toHaveBeenCalled();
    expect(clickSpy).toHaveBeenCalled();
    expect(revokeURL).toHaveBeenCalledWith('blob:test');

    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('is no longer defined in App.tsx source', () => {
    const appSrc = fs.readFileSync(
      path.resolve(__dirname, '../App.tsx'),
      'utf-8',
    );
    expect(appSrc).not.toMatch(/function downloadJson/);
  });
});

// ---------------------------------------------------------------------------
// 11 — Popover trigger optional in controlled mode
// ---------------------------------------------------------------------------
describe('Item 11: Popover trigger optional in controlled mode', () => {
  it('renders controlled popover without a trigger prop', async () => {
    const { Popover } = await import('../shared/components/Popover');
    const onOpenChange = vi.fn();
    render(
      <Popover open={true} onOpenChange={onOpenChange}>
        <p>Dialog content</p>
      </Popover>,
    );
    expect(screen.getByText('Dialog content')).toBeInTheDocument();
  });

  it('PlayChordButton source does not use <span /> as trigger', () => {
    const src = fs.readFileSync(
      path.resolve(__dirname, '../features/piano/PlayChordButton.tsx'),
      'utf-8',
    );
    expect(src).not.toMatch(/<span\s*\/>/);
  });
});

// ---------------------------------------------------------------------------
// 6 — Shared AudioEngine via context
// ---------------------------------------------------------------------------
describe('Item 6: Shared AudioEngine context', () => {
  it('AudioEngineProvider is exported from audio feature', async () => {
    const mod = await import('../features/audio');
    expect(mod).toHaveProperty('AudioEngineProvider');
  });

  it('useAudioSynthesis works inside AudioEngineProvider', async () => {
    const { AudioEngineProvider, useAudioSynthesis } = await import(
      '../features/audio'
    );
    const { renderHook } = await import('@testing-library/react');
    const { createElement } = await import('react');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const wrapper = ({ children }: { children: React.ReactNode }) =>
      createElement(AudioEngineProvider, null, children);

    const { result } = renderHook(() => useAudioSynthesis(), { wrapper });
    expect(result.current).toHaveProperty('playNote');
    expect(result.current).toHaveProperty('playChord');
    expect(result.current).toHaveProperty('stopAll');
  });
});

// ---------------------------------------------------------------------------
// 10 — React.lazy for conditional components
// ---------------------------------------------------------------------------
describe('Item 10: Lazy-loaded conditional components', () => {
  it('App.tsx imports SavedListsBrowser or ChordListBar via React.lazy', () => {
    const src = fs.readFileSync(
      path.resolve(__dirname, '../App.tsx'),
      'utf-8',
    );
    // At least one of them should be lazy-loaded
    const hasLazy = src.includes('React.lazy') || src.includes('lazy(');
    expect(hasLazy).toBe(true);
  });

  it('App.tsx includes a Suspense boundary', () => {
    const src = fs.readFileSync(
      path.resolve(__dirname, '../App.tsx'),
      'utf-8',
    );
    expect(src).toMatch(/Suspense/);
  });
});
