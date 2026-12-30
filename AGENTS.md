# Project Studio — repository engineering standards

## Baseline and scope
- Repository name: project-studio (Preferred); BOP Studio is the Bruce Owens Painting pilot interface.
- P0.2.1 is the current source baseline. Offline engine/regression checks passed; desktop browser, mobile and print acceptance remain pending. Do not represent it as production-ready.
- Preserve the original 1536 × 1024 scene PNGs, WebP runtime copies, surface masks and protected geometry. New treatments must not recolor unrelated surfaces.
- Preserve the version-1 local project JSON format until an explicitly approved, validated migration is available. Maintain independent saved alternatives and sample records.
- Keep the existing HTML/CSS/JavaScript and native Canvas architecture. No new dependencies, cloud services or major architecture changes without approval.
- Color names, HEX values, style/project/tone suggestions, stain and sheen previews are illustrative, not manufacturer-approved product specifications. Confirm exact materials with physical swatches and contractor review.
- Keep multi-space project architecture, additional templates, authorized manufacturer data, and customer photo import as separate scoped milestones. No fake template options, live estimates, discounts or availability promises.
- Offline by default. No telemetry, account requirements, unsolicited network calls, automatic uploads, submission or data storage. Keep the existing CSP restrictive. Real customer photos, project files, sample plans, contact details and credentials must stay outside Git.
- Use changed-files-only patches for subsequent work. Maintain documentation in README.md rather than duplicate handoff documents.

## Working and validation
- Use non-admin repository-root VSCodium PowerShell commands. Build via `node .\build.cjs`; standalone HTML is generated and ignored.
- Run `node --check` on changed JavaScript. Run optional existing QA when test tooling is available; do not install dependencies without approval. Report the actual browser/engine validation results separately.
- Do not change execution policy, disable browser security, add remote services or bypass permission controls to get tests running.
- Never automatically stage, commit, push, publish or deploy; show status and changed files for user review. No automatic `npm audit fix --force`.
