# Verification

## Build and preservation

- `npm run build` generates complete English and German pages with 18 individual projects and 10 legacy redirects.
- `npm test` checks 57 archived files. It compares 40 unchanged originals, seven pages with metadata changes, three files with precise path repairs and seven reviewed files pinned by checksum.
- The test checks the Android download targets on the English and German homepages, both galleries and the archived homepage. It verifies both APKs against `downloads/SHA256SUMS.txt`. The Android build separately verifies signing and alignment.
- The project inventory includes nine public repositories and five private entries. Private entries expose only portfolio IDs, languages and visibility flags. The verifier checks project destinations and new-tab link attributes.
- The verifier checks content security and referrer policies, archive indexing directives, service worker paths and allowed link schemes.
- Local links, assets, bilingual deep links, language metadata and dark defaults are checked automatically.

## Browser coverage

English is the default language; `/de/` provides German. Both pages share the same approved projects. Language selection, flags, section preservation, search/counts, mobile navigation and archive access were tested. Desktop and mobile layouts have been visually reviewed.

Dark mode is the initial theme, regardless of the operating-system preference. The moon indicates dark mode; the sun indicates light mode. An explicitly chosen theme persists across language changes and reloads. Browser coverage verifies the default, both transitions, icon visibility and localized accessible labels.

Agentic Engineering includes autonomous app development, Codex, Grok Build, Claude Code and Antigravity in app/CLI workflows, MCP, plugins, structured agent instructions and API-based AI integration.

## Archive limitations

Original placeholder links, dynamic hash routes and animations are retained. The Fuel page links to the public project in place of its old demo host. Browser checks cover the archived timers, RepCounter, Card Manager, Gem Calculator and Connect navigation. Third-party availability is outside the preservation guarantee.

Local evidence and privacy-review notes are kept under ignored `artifacts/`, not in the public source tree.
