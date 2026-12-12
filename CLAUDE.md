# IOC Scratchpad

Open-source Chromium Manifest V3 side-panel extension for rapid incident-response triage. Responders paste raw log snippets into a scratchpad; the extension refangs, normalizes, deduplicates, filters private data locally, and routes only unseen public reputational IOCs (`ipv4`, `ipv6`, `domain`, `url`, `md5`, `sha1`, `sha256`) to user-enabled free or paid threat intelligence APIs.

## Commands

- `npm install`: install dependencies (Node 20.19+).
- `npm test`: run the Vitest suites in `tests/`.
- `npm run build`: strict type check, then Vite build of the unpacked extension into `dist/`.
- `npm run dev`: rebuild `dist/` on change (development mode, with source maps).
- Load in Chromium: `chrome://extensions`, enable Developer mode, "Load unpacked", pick `dist/`.

## Tech Stack

- TypeScript (strict mode enabled)
- Preact (side panel and settings UI)
- Vite (multi-entry Manifest V3 build outputting to `dist/`)
- Vitest (unit tests for parser, canonicalization, privacy filters, rate buckets, and exporters)
- Plain CSS with CSS custom properties (dark and light triage themes)

## Non-Negotiable Security & Architecture Rules

1. **Worker-only network egress.** All `fetch` calls run strictly inside the Manifest V3 background service worker (`src/background/`). Never call external APIs from `src/sidepanel/` or `src/settings/`.
2. **Narrow manifest permissions.** Declare explicit `host_permissions` per supported provider origin in `manifest.json`. Never request `<all_urls>`.
3. **Key isolation.** Store API keys only in `chrome.storage.local` (never `chrome.storage.sync`). Mask keys in the settings UI by default, and never log request headers, keys, or raw pasted text to console errors or exports.
4. **Pre-flight private-data blocklist.** Before queueing any external lookup, block RFC1918 IPv4 ranges, loopback, link-local, documentation/reserved ranges, IPv6 loopback/link-local/ULA (`fc00::/7`), `.local`, `.internal`, and user-configured internal domain suffixes. Surface blocked items locally with a `local-only` badge.
5. **URL query stripping.** Strip query strings and fragments from URLs by default before external submission.
6. **Safe rendering.** Never use `innerHTML` or `dangerouslySetInnerHTML`. Render all provider fields as plain escaped text and do not auto-link untrusted domains or URLs.
7. **Event-driven Manifest V3 lifecycle.** Do not rely on `setInterval` for background polling. Trigger extraction and diff dispatch on scratchpad updates (with a short settle debounce), persist queue state in IndexedDB, and use `chrome.alarms` (minimum 30s period) only for backed-off retry sweeps.
8. **Defanged exports.** Always defang exported URLs and domains (`hxxp`, `[.]`) in Markdown and CSV outputs, and export structured IOC rows plus analyst dispositions rather than raw scratchpad text.

`tests/manifest.test.ts` and `tests/architecture.test.ts` enforce rules 1, 2, 3, 6 and 7 statically. Keep them passing; extend them rather than loosen them.

## Repository Layout

```
ioc-scratchpad/
├── manifest.json      # Copied verbatim into dist/ by vite.config.ts
├── vite.config.ts     # root = src/; entries: sidepanel, settings HTML + background.ts
├── vitest.config.ts
├── tsconfig.json
├── package.json
├── CLAUDE.md
├── src/
│   ├── shared/        # Canonical types, messages, provider IDs, tier defaults
│   ├── parser/        # Refanger, extractors, canonicalizers, PSL + blocklist filter
│   ├── adapters/      # Provider interface + VirusTotal, AbuseIPDB, MalwareBazaar, urlscan, GreyNoise, Shodan
│   ├── background/    # Service worker, diff dispatcher, token-bucket queues, badge counter
│   ├── storage/       # IndexedDB session/verdict cache + chrome.storage.local key/settings wrapper
│   ├── export/        # Client-side defanged Markdown and CSV report formatters
│   ├── sidepanel/     # Split view: scratchpad on top, hits-first buckets below
│   ├── settings/      # Engine toggles, free/paid/custom tier limits, internal domain suffixes
│   └── styles/        # Shared theme.css (CSS custom properties, dark + light)
└── tests/             # Vitest suites covering parser, filters, queues, adapters, and exporters
```

Build output: `dist/manifest.json`, `dist/background.js` (fixed name, module worker), `dist/sidepanel/index.html`, `dist/settings/index.html`, hashed files in `dist/assets/`.

## Core Contracts

- **IOC types:** `ipv4 | ipv6 | domain | url | md5 | sha1 | sha256`
- **Canonicalization:** Refang `hxxp`/`hxxps`, `[.]`, `(.)`, `{.}`, and `[:]`; lowercase domains, URL hosts, IPv6 addresses (compressed canonical form), and hex hashes; enforce exact hex lengths (`32`, `40`, `64`).
- **Domain noise rejection:** Validate domains against the Public Suffix List and reject common file extensions (`.exe`, `.dll`, `.ps1`, `.bat`, `.sh`, `.log`, `.json`, `.xml`, `.yml`, `.yaml`, `.csv`, `.txt`).
- **Provider settings profile:** Each engine has `enabled: boolean`, `tier: 'free' | 'paid' | 'custom'`, `mode: 'always' | 'on_demand' | 'escalate_only'`, and token-bucket limits (`perMinute`, `perDay`, optional `perWeek`).
- **Verdict shape:** Every adapter returns `{ provider, iocKey, status: 'flagged' | 'clean' | 'unknown' | 'rate_limited' | 'error', summaryRatio, detections, totalEngines, lastSeenUtc, asnOrContext, fetchedAtUtc }`.
- **Cache TTLs:** Default 6 hours for IPs/domains/URLs and 14 days for immutable file hashes.
- **Side panel layout:**
  - Top pane: plain textarea scratchpad, global outbound pause toggle, and one-click incident wipe (clears scratchpad and session cache while preserving API keys and settings).
  - Bottom pane: collapsible buckets in order — `Flagged` (expanded by default), `Queued / Errored` (compact status row), and `Clean / Unknown` (collapsed with count). Each flagged row supports disposition tagging (`Confirmed Malicious`, `Benign / Shared Infra`, `Needs Follow-Up`) and a one-line note.
  - Toolbar badge: quiet count of unique flagged IOCs when the panel is closed.
- **Post-incident export (v1):** One-click copy Markdown and download CSV containing executive counts, defanged IOC table with per-provider ratios and dispositions, chronological UTC sighting log, and scope/coverage footnote listing enabled engines, tier profiles, and any unchecked rate-limited or errored items.

## Alpha Wave 1 Milestones

1. **Scaffold & toolchain:** Initialize `package.json`, strict `tsconfig.json`, Vite MV3 build, Vitest config, and narrow `manifest.json`. Verify `npm test` and `npm run build` pass.
2. **Parser & privacy filter (`src/parser/`):** Implement refanging, typed extraction, canonicalization, PSL domain validation, file-extension rejection, URL query stripping, and private/internal blocklists with comprehensive Vitest tests.
3. **Storage, adapter contract & rate buckets (`src/storage/`, `src/adapters/`):** Define shared verdict/settings interfaces, free/paid/custom tier defaults (starting with VirusTotal `4/min`, `500/day` and AbuseIPDB `1000/day`), IndexedDB TTL cache, and token-bucket queue with `429` backoff and Vitest unit tests.
4. **Background worker & split side panel (`src/background/`, `src/sidepanel/`, `src/settings/`, `src/export/`):** Wire debounced diff dispatch, toolbar badge updates, hits-first collapsible buckets, disposition notes, masked key settings, incident wipe, and defanged Markdown/CSV report export.

## Implementation Decisions (scaffold)

Choices the spec left open. Revisit freely.

- **Provider origins** live in `src/shared/providers.ts`; a test keeps them in lockstep with `manifest.json` `host_permissions`. Adding a provider means editing both.
- **urlscan.io is search-only.** Never call its scan/submit endpoint: submissions can make the URL public.
- **Public Suffix List is bundled** at build time (planned: `tldts`), never fetched at runtime.
- **Shodan** uses `api.shodan.io` (needs a key). The keyless `internetdb.shodan.io` is an option for a free tier later; it would need its own host permission.
- **Custom-tier providers** (user-supplied endpoints) will need `optional_host_permissions` requested at runtime per origin; not added yet.
- **No `@preact/preset-vite`:** JSX compiles through tsconfig `jsxImportSource: "preact"`, which avoids the preset's prerender dependency tree.
- **Extension page CSP** is tightened to `script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`.
- **Minimum Chrome 116** for a stable `chrome.sidePanel` API.
