# IOC-Scratchpad
Open-source Chromium side panel for incident response triage. Paste raw logs to refang, deduplicate, and block private data locally, then route only new public IPs, domains, URLs, and hashes to BYOK free or paid threat intel APIs with rate-limit queues and defanged Markdown/CSV export.

## Development

```sh
npm install
npm test        # Vitest suites
npm run build   # type check + build the unpacked extension into dist/
```

Load `dist/` in Chromium via `chrome://extensions` → Developer mode → Load unpacked. See [CLAUDE.md](CLAUDE.md) for the spec, security rules and roadmap.
