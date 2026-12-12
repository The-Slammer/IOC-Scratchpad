import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PROVIDERS } from '../src/shared/providers';

const manifest = JSON.parse(
  readFileSync(resolve(import.meta.dirname, '../manifest.json'), 'utf8'),
) as {
  manifest_version: number;
  permissions?: string[];
  host_permissions?: string[];
  optional_host_permissions?: string[];
  content_scripts?: unknown[];
  background: { service_worker: string; type?: string };
};

describe('manifest.json (CLAUDE.md rule 2: narrow permissions)', () => {
  it('is Manifest V3 with a module service worker', () => {
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.background.service_worker).toBe('background.js');
    expect(manifest.background.type).toBe('module');
  });

  it('never requests broad host access', () => {
    const all = [
      ...(manifest.host_permissions ?? []),
      ...(manifest.optional_host_permissions ?? []),
      ...(manifest.permissions ?? []),
    ];
    for (const entry of all) {
      expect(entry).not.toBe('<all_urls>');
      expect(entry).not.toMatch(/^\*:\/\//);
      expect(entry).not.toMatch(/^https?:\/\/\*/);
    }
  });

  it('only asks for the API permissions the extension uses', () => {
    expect([...(manifest.permissions ?? [])].sort()).toEqual(['alarms', 'sidePanel', 'storage']);
    expect(manifest.content_scripts).toBeUndefined();
  });

  it('declares exactly one https host permission per provider origin', () => {
    const expected = Object.values(PROVIDERS)
      .map((p) => `${p.origin}/*`)
      .sort();
    expect([...(manifest.host_permissions ?? [])].sort()).toEqual(expected);
    for (const p of Object.values(PROVIDERS)) {
      expect(new URL(p.origin).protocol).toBe('https:');
    }
  });
});
