#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { generateReadme } from "./generate.js";
import type { Manifest } from "./types.js";

interface Args {
  input?: string;
  out?: string;
  hideBadges: boolean;
  help: boolean;
}

function parseArgs(argv: string[]): Args {
  const args: Args = { hideBadges: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") args.help = true;
    else if (a === "--out") args.out = argv[++i];
    else if (a === "--hide-badges") args.hideBadges = true;
    else if (!a.startsWith("-")) args.input = a;
    else throw new Error(`Unknown option: ${a}`);
  }
  return args;
}

const HELP = `evidence-bundle-readme-generator — emit a Markdown README from an evidence-bundle manifest

Usage:
  evidence-bundle-readme-generator <manifest.json> [--out README.md] [--hide-badges]

Sections rendered:
  - Title (bundle subject) + purpose/items/signed/expires badges
  - Bundle identity (id, creator, created_at, spec version)
  - Items table with hash + size + media type
  - Relationships table
  - Provenance (agent card, tool card, prompt provenance, OTel trace, model, query)
  - Signature (algorithm, signer, signed_at, truncated value)
  - Labels (when present)

Exit codes:
  0 — README emitted
  2 — usage / I/O error`;

export function run(argv: string[]): number {
  let args: Args;
  try {
    args = parseArgs(argv);
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    return 2;
  }
  if (args.help || !args.input) {
    process.stdout.write(`${HELP}\n`);
    return args.help ? 0 : 2;
  }

  let m: Manifest;
  try {
    m = JSON.parse(readFileSync(args.input, "utf8")) as Manifest;
  } catch (e) {
    process.stderr.write(`error reading input: ${(e as Error).message}\n`);
    return 2;
  }

  let md: string;
  try {
    md = generateReadme(m, { hideBadges: args.hideBadges });
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    return 2;
  }

  if (args.out) writeFileSync(args.out, md, "utf8");
  else process.stdout.write(md);
  return 0;
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  try {
    process.exit(run(process.argv.slice(2)));
  } catch (e) {
    process.stderr.write(`fatal: ${(e as Error).message}\n`);
    process.exit(2);
  }
}
