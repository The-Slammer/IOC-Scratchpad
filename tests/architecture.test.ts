import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

/**
 * Static guardrails for the non-negotiable rules in CLAUDE.md. They scan the
 * source text, so they catch the obvious violations, not every possible one.
 */

const srcDir = resolve(import.meta.dirname, '../src');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

const files = sourceFiles(srcDir).map((path) => ({
  rel: relative(srcDir, path).split('\\').join('/'),
  text: readFileSync(path, 'utf8'),
}));

function offenders(pattern: RegExp, allow: (rel: string) => boolean = () => false): string[] {
  return files.filter((f) => !allow(f.rel) && pattern.test(f.text)).map((f) => f.rel);
}

describe('architecture guardrails', () => {
  it('finds source files to scan', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it('rule 1: network calls only in src/background or src/adapters', () => {
    // Adapters are only ever imported by the worker; UI pages must message it instead.
    const network = /\bfetch\s*\(|\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b|sendBeacon/;
    expect(
      offenders(network, (rel) => rel.startsWith('background/') || rel.startsWith('adapters/')),
    ).toEqual([]);
  });

  it('rule 1: UI pages never import adapters', () => {
    const importsAdapters = /from\s+['"][./]*\/?adapters/;
    expect(
      offenders(importsAdapters, (rel) => !rel.startsWith('sidepanel/') && !rel.startsWith('settings/')),
    ).toEqual([]);
  });

  it('rule 3: keys never touch chrome.storage.sync', () => {
    expect(offenders(/storage\.sync\b/)).toEqual([]);
  });

  it('rule 6: no innerHTML, outerHTML, insertAdjacentHTML or dangerouslySetInnerHTML', () => {
    expect(
      offenders(/\binnerHTML\b|\bouterHTML\b|insertAdjacentHTML|dangerouslySetInnerHTML|document\.write/),
    ).toEqual([]);
  });

  it('rule 7: no setInterval polling', () => {
    expect(offenders(/\bsetInterval\s*\(/)).toEqual([]);
  });
});
