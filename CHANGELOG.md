# Changelog

## v0.1.0 — 2026-05-26

- Initial release: `generateReadme(manifest, opts?)` → Markdown for an evidence-bundle.
- Renders bundle subject + identity badges (purpose, items count, signed/unsigned, expires-or-EXPIRED).
- Items table with humanized sizes (B / KB / MB / GB), short sha256, anchored ids, plus a total-size summary.
- Relationships table with predicate emphasis (`cites`, `supersedes`, `derived-from`, `contradicts`, `summarizes`, `redaction-of`).
- Cross-spec provenance section linking back to Agent Card / Tool Card / Prompt Provenance URIs + OTel trace id + model + retrieval query.
- Signature section with truncated value display.
- Optional Labels section (omitted when none).
- CLI: `evidence-bundle-readme-generator <manifest.json> [--out FILE] [--hide-badges]`.
- Two fixtures: full Q2 2026 vendor-risk audit pack (3 items, 2 relationships, full provenance, ed25519 signed) and a minimal expired/unsigned incident-response pack.
- Completes the readme-gen quartet alongside `agent-card-readme-generator`, `mcp-server-readme-generator`, and `prompt-provenance-readme-generator`.
- Node 20/22 CI (lint, typecheck, coverage, build, demo, `npm audit`), AGPL-3.0-or-later, Dependabot.
