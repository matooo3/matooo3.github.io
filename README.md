# Matze — Portfolio

The English and German portfolio pages use static HTML, CSS, JavaScript and local fonts. Two older pages in the archive still use Google Fonts.

- Portfolio (English, default): https://matooo3.github.io/
- German: https://matooo3.github.io/de/
- Original website: https://matooo3.github.io/archiv/
- Repository baseline before the redesign: `5d140cc95c52a65fbb990067e89a4696da4ee907`
- First migration commit: `8c6d5e0` — moves all 57 original files without content changes.

## Local development

Requires Node.js 20 or newer. No dependency installation is needed.

```sh
npm run build
npm test
npm run dev -- --port 4173
```

Open http://127.0.0.1:4173. The preview listens on the loopback interface by default and serves the site's pages and assets. GitHub Pages serves the repository root on `main`, including tracked source and metadata. `.nojekyll` prevents Jekyll from interpreting the archived files.

## Editing

- `data/projects.mjs`: curated project names, descriptions, tags, visibility and links.
- `data/repositories.json`: explicitly approved repository inventory dated 2026-09-14. No source code or credentials from other repositories are copied here.
- `scripts/snapshot-repositories.mjs` refreshes the nine approved public repositories. It skips private projects and stops if a public repository becomes private.
- `scripts/build.mjs`: generates `index.html`, legacy redirect stubs and the archive manifest. Run after changing content, and commit the generated HTML.
- `data/i18n.mjs`: English copy and the language control. The build emits complete English and German HTML, including metadata and accessible labels. The archive is preserved in its original language.
- `styles.css`: responsive layout and light/dark themes.
- `app.js`: progressive enhancements: search, category filters, project details, navigation, copy email and theme persistence. Dark mode is the default; the theme icon shows the current mode. An explicitly chosen mode persists across both languages.
- `assets/`: local fonts, licensed icons, project imagery and generated hero illustration. See `ASSETS.md`.

The directory lists 18 projects, including five private projects and four experiments from the original site. Private projects have public titles and summaries. Their inventory entries contain only a portfolio ID, language and visibility flag. Older bookmarks are matched locally using a digest of the fragment when JavaScript and Web Crypto are available. Earlier Git revisions retain previously published metadata.

## Archive preservation

All 57 original paths live under `archiv/`. The verifier checks 41 files byte for byte against the original commit. Eight pages differ only in their head metadata. Three files include these path repairs, plus head metadata where applicable.

1. RepCounter's Website link now returns to the archived homepage.
2. Connect's manifest uses relative start, icon and scope paths.
3. The original service worker registration pointed at a nonexistent root file. It now registers the new `archiv/archive-worker.js` relative to the registration script. That worker only controls the archive, intercepts no requests and caches nothing.

The verifier pins the other five files by checksum. The Card Manager HTML and script render names as text, restrict images to local data and store cards as JSON. Existing lists migrate on the first successful edit. This demo uses unencrypted browser storage and is intended for sample data. Two RepCounter scripts keep settings changes from overwriting the saved count. The Fuel landing page uses local icons and allows its original script by hash.

All pages set a Content Security Policy and suppress referrer information. The archive permits specific legacy inline handlers by hash. Each archive page requests `noindex, nofollow`. Crawlers can read that directive and the archive remains publicly accessible.

The 10 old non-home HTML routes have small redirect stubs. They preserve query parameters and fragments, including hash routing. The 404 page also resolves exact known old file paths. Unknown paths remain 404s. `/` is intentionally the new portfolio; `/archiv/` is the original homepage.

The archived Fuel page now points to the public NutriPilot repository and local navigation. References to its retired demo host have been removed. The original `#fun` link still points to the navigation itself.

## Verification

`npm test` checks preservation, allowed repairs, repository coverage, every local HTML reference, CSS asset references, and legacy redirect coverage. Browser checks and known external limitations are recorded in `VERIFICATION.md`.

To recover the exact original version, check out the baseline commit in a separate worktree. The archive-only commit also preserves the original contents without any path repairs. Do not overwrite `archiv/` when updating the new portfolio.
