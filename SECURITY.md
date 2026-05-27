# Security Policy

`evidence-bundle-readme-generator` is a pure-transform library and CLI: it reads an evidence-bundle `manifest.json` and emits Markdown. No network listener, no remote fetch, no execution of user-supplied code, no signature verification (use `evidence-bundle-builder` for that).

The input may include internal item paths, source URIs, signer identities, OTel trace IDs, and labels that are sensitive in your environment. The Markdown output includes those values verbatim — be deliberate about where you publish the rendered README.

## Supported versions

Only the latest tagged release is supported.

## Reporting a vulnerability

Please use GitHub Security Advisories for private disclosure:

- [Open a security advisory](https://github.com/mizcausevic-dev/evidence-bundle-readme-generator/security/advisories/new)

Do not file public issues for security reports.
