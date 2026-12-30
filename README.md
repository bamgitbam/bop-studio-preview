# Project Studio — local repository baseline

**Current pilot candidate:** BOP Studio P0.2.2 (mobile polish over the P0.2.1 repository baseline). The original repository ZIP is a complete source baseline; subsequent changes are changed-files patches. It includes the two approved original images and their runtime WebP copies. No installer, server, dependency installation, Git history or remote account is required. The standalone HTML is generated locally and is not the authoritative source.

## Initialize locally (VSCodium PowerShell)

Extract the ZIP into a fresh local development directory. Open the extracted `project-studio` folder in VSCodium. From that folder:

```powershell
git init -b main
node .\build.cjs
git status --short --branch
```

Open the generated standalone HTML in a local browser. Verify color filtering, paint/stain selection, saved designs, sample plan and project export/reopen. P0.2.1 mobile workflow acceptance was user-reported with screenshots; confirm P0.2.2 layout changes and remaining print/browser acceptance. Review the source before deciding whether to stage or commit. Keep any actual customer material and local project exports outside the repository, in a private location you control. No Git remote is configured or needed for local history.

`AGENTS.md` records repo-specific engineering boundaries. `.gitignore` excludes generated builds, local customer records and developer-only state. Its rules are guardrails, not guarantees; review each staged file before a commit. Source and both approved image asset formats are included in the baseline.

---

## P0.2.2 mobile first-impression polish (candidate)

- User confirmed P0.2.1 mobile checks on Dec 29, 2026 and supplied screenshots of Exterior, Kitchen, Design alternatives, Sample plan and Consultation. The photograph was too low on the initial visualizer screen and the workflow tab strip clipped Consultation; these are the only UX issues addressed here.
- On phone widths up to 760px, the photograph and split control move immediately after the visualizer heading. All four workflow tabs fit as a wrapping grid; project controls and top spacing are slightly tightened.
- Actual DOM nodes move rather than duplicating controls or changing keyboard order. Resizing to desktop restores the original visual order; desktop layout rules and project data are unchanged. The original size/ratio of the photograph and image assets are unchanged.
- No new dependencies, storage, network requests, changes to paint rendering or project schema. Build filename advances to P0.2.2.
- Qualification: engine/DOM-shim regression and responsive node ordering checks are run locally; optional real browser test checks 390×844, 320×690, all four navigation tabs, photo within first viewport, split adjacency and desktop restoration. Browser executable is unavailable in the development environment, so P0.2.2 actual mobile visual acceptance remains pending.
- Apply the P0.2.2 changed-files patch to the P0.2.1 repository working copy, rebuild with Node, check the mobile and desktop views, and review the diff before committing. No staging, commit, push or deployment is performed here.

---

## P0.2.1 release notes and prior history

# BOP Studio — P0.2.1 (pilot candidate)

## P0.2.1 changed-files patch
Apply this patch over a **fresh P0.2 source working copy** (index.html at the project root). No image or geometry changes; original PNGs and P0.2 WebP runtime assets must remain present. Build with `node .\build.cjs` to generate the standalone BOP Studio HTML. Archive P0.2 as the prior qualified baseline. No dependency installs, deployment, staging or commits.

### Pilot refinements
- BOP Studio branding. Removed redundant concept, version and privacy badges/footer and sheen instruction. Exterior and Kitchen are the two active templates; the timber surface names are coating-neutral.
- The original 24 paint colors plus 96 new colors (120 total); 12 color families; 11 project tags; 11 style tags; 6 tone tags. Combine the four filters, search name/HEX, paginate 24 at a time, clear filters, or use custom HEX. Stain uses its separate 8-color palette. Filters are suggestions from local family/lightness/saturation rules, not product suitability or manufacturer data. All color names/HEX are illustrative; no official Benjamin Moore or Sikkens catalog has been imported.
- Wood surfaces support both paint and stain. Opaque paint uses mask-normalized lighting smoothing to suppress grain/knots; stain retains original texture. Door smoothing is gentler to help preserve panel structure. This is an approximate preview, not a guarantee of concealed knots, surface preparation, or actual coating appearance.
- Existing P0.2 project schema remains version 1. Saved selections and sample identities remain compatible, though painted wood previews now use the improved renderer. File export names and consultation heading use BOP Studio. CSP and local-only operation unchanged. Safety-critical sample/product and draft-sharing information retained where it is relevant.
- Deferred: multiple independently named spaces (house style, bedrooms, bathrooms, living rooms); customer photo import/segmentation; licensed or otherwise authorized manufacturer color data, swatch metadata and product compatibility; additional scene templates. Future independent room identity must be separate from reusable template identity; no pretend templates or duplicate room labels added to this release.

### P0.2.1 qualification
- Offline canvas/DOM-shim tests: PASS, 120 distinct paint names/HEX values; all filter options have results; combined filters, search, empty results, pagination and reset. Paint-only texture suppression test on exterior timber, stain preservation, adjacent siding unchanged, protected pixels unchanged, undo restores stain. Prior P0.2 engine and planning tests retained.
- Browser QA attempted with existing Chromium wrapper: blocked because /usr/lib/chromium/chromium is missing. No browser security settings changed. Actual desktop/mobile layout and print/download interaction pending acceptance.
- Code and standalone static checks and patch reconstruction verified at packaging.

---

## Historical P0.2 baseline notes (preserved)
### Project Studio — P0.2

Private, local proof-of-concept for Bruce Owens Painting. Reusable basis for other contractors. No production deployment or actual quote submission.

## Run / apply the source patch
Open the delivered self-contained `Project Studio P0.2.html` in a modern browser. It is fully local and needs no internet connection, account, install or server.

For source development, extract the existing P0.1 Source ZIP into a **fresh working copy**. Apply the P0.2 Source Patch into the project root (the folder containing index.html), overwriting the included source files and adding the two WebP assets. The patch is cumulative relative to P0.1; it can also be applied to a P0.1.1 working copy. Retain the original PNGs in assets/. Do not overwrite the archived P0.1 or P0.1.1 baselines.

Build with Node built-in modules only from repository-root VSCodium PowerShell:

```powershell
node .\build.cjs
```

Open the resulting self-contained HTML. If local source asset requests are restricted, use the standalone build rather than changing browser security settings.

## P0.2 workflow
- **Visualize:** full-width photo by default, optional fit; the selected-area outline no longer tints the paint color. Surface masks, 24 illustrative paint colors, 8 stain colors, custom HEX, 6 sheen comparison buttons, 3 stain opacity options, coordinated looks, split view, undo, restore, reset and PNG design export retained.
- **Design alternatives:** save up to 12 named immutable selection snapshots with previews; load editable copies (Undo restores prior working design); compare two designs visually and by surface. Each template has its own working design. Use a saved design for sample planning.
- **Sample plan:** choose the current design, named alternative or exclude each space; per-surface finish, physical sample status, optional manufacturer/product/color reference and sample location or notes. Changing a working finish creates a different sample identity so old notes are not attached to a different finish. The print sheet includes images and selections where available.
- **Consultation:** adaptive service-specific prompts, stage, condition, notes, timeframe, short-notice flexibility, seasonal preference and incentive interest, new/returning customer preference, optional demo contact details, reviewable draft, local text download and printable review. Never submits an actual request, offers pricing, or promises availability.
- **Local project file:** explicit named-project JSON export/import, including both working designs, saved alternatives, sample details and consultation fields. No automatic browser storage. The user must retain exported local files. An import validates known template/region IDs, bounded text, enums, color syntax, schema version, and records; unknown or malformed values are rejected. Unsaved replacement requires confirmation. Exports may contain any contact information the user enters; share only intentionally.

## Privacy and architecture
- Original fictional 1536 × 1024 approved PNGs are byte-identical to P0.1/P0.1.1. P0.2 includes high-quality, same-size WebP runtime derivatives (quality 95, encoded from approved originals with ImageMagick). The originals remain authoritative, with no new image generation. This reduces the standalone payload and avoids duplicating large files in the Library. The runtime mask regression suite is executed against these actual derivatives.
- Template geometry/ownership and protected layers retained. Recoloring and snapshots create in-memory derivatives only.
- CSP denies network connections; no analytics, persistent storage, cloud calls, accounts, third-party runtime dependencies or automatic submissions. Source build uses Node built-ins. No new packages installed.

## Validation
- Source and standalone JS syntax checks: PASS. Standalone HTML static checks (balanced structural tags, unique IDs, exactly two embedded WebP images, no external script/style references, connection-blocking CSP): PASS.
- Existing offline Canvas/DOM-shim regression: PASS against WebP runtime images: all 13 surface references; 25 hardware reference points; 89,881 fully protected exterior pixels and 138,763 fully protected kitchen pixels unchanged in tested designs; targeted color, unchanged sky/floor, wall isolation, sheen, stain coverage, split, undo, reset, independent template state.
- P0.2 offline regression: PASS, named alternatives independent and preview output differs; duplicate name rejection; selected-area outline interior unchanged; saved design sample source, sample notes and status, service-specific detail, seasonal and returning-customer preferences, consultation draft, exact JSON round-trip, invalid scheme/color/region/plan rejection, saved-design removal fallback.
- Original assets SHA-256 unchanged from P0.1.1. WebP decoded image comparison PSNR roughly 41 dB exterior and 44 dB kitchen.
- Real browser QA: P0.1 and P0.1.1 desktop screenshots supplied by the user confirmed rendering and controls. P0.2 browser acceptance remains pending; Chromium executable is absent in this workspace. Browser layout, actual download/open file chooser, print output, mobile behavior and performance must be verified. DOM-shim testing is not a real browser test. Optional browser QA is included but not executed here.
- Known limitations: manual masks may show fine edges and conservative protection halos, especially around fixtures or foliage with extreme colors. Color, sheen and stain remain illustrative, not Benjamin Moore or Sikkens verified product data. All selections are for professional review and physical sample verification, not approved specifications or estimates. No customer-photo import, automated segmentation, backend quote delivery, actual scheduling/pricing or cross-business data.

## Files
- index.html, styles.css — layout and accessible controls.
- templates.js — image metadata, protected paths, masks, swatches and example looks.
- studio.js — local Canvas renderer and independent working designs.
- planning.js — local project state, alternatives, sample plan, consultation, import validation, print/export.
- assets/ — two original PNGs from baseline and two WebP runtime derivatives in P0.2 patch.
- build.cjs — dependency-free single-HTML build.
- qa-canvas.cjs — optional test using existing @napi-rs/canvas development test runtime.
- qa.cjs — optional Playwright/working Chromium QA. Set CHROMIUM_PATH if required; no dependency installation performed.

## Acceptance
Open the standalone file. Save Coastal Sage as Design A and a contrasting palette as Design B. Compare both, select a design for sample planning, choose a sample status and enter a reference or note, set preferred consultation service and timing, review, export the JSON, reopen it, and check the named options and notes. Print only after review. Test desktop and phone. Do not send real customer data during the demonstration or deploy without approval.
