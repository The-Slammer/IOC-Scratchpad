import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const rootDir = import.meta.dirname;
const srcDir = resolve(rootDir, 'src');

/**
 * Copies the root manifest.json into dist/ unchanged, so the file that is
 * reviewed in git is exactly the file Chrome loads.
 */
function emitManifest(): Plugin {
  const manifestPath = resolve(rootDir, 'manifest.json');
  return {
    name: 'ioc-scratchpad:emit-manifest',
    buildStart() {
      this.addWatchFile(manifestPath);
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'manifest.json',
        source: readFileSync(manifestPath, 'utf8'),
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  // HTML entries live under src/, so dist/ mirrors src/sidepanel and src/settings.
  root: srcDir,
  base: './',
  publicDir: false,
  plugins: [emitManifest()],
  build: {
    outDir: resolve(rootDir, 'dist'),
    emptyOutDir: true,
    target: 'chrome116',
    sourcemap: mode === 'development',
    minify: mode !== 'development',
    modulePreload: false,
    rollupOptions: {
      input: {
        sidepanel: resolve(srcDir, 'sidepanel/index.html'),
        settings: resolve(srcDir, 'settings/index.html'),
        background: resolve(srcDir, 'background/index.ts'),
      },
      output: {
        // The service worker path is fixed because manifest.json names it.
        entryFileNames: (chunk) =>
          chunk.name === 'background' ? 'background.js' : 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
}));
