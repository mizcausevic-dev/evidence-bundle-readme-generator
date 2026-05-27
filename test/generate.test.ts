import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { generateReadme } from "../src/generate.js";
import type { Manifest } from "../src/types.js";

const here = fileURLToPath(new URL(".", import.meta.url));

function load(name: string): Manifest {
  return JSON.parse(readFileSync(`${here}/../fixtures/${name}`, "utf8")) as Manifest;
}

describe("generateReadme", () => {
  it("renders the bundle subject as the title", () => {
    const md = generateReadme(load("manifest.json"));
    expect(md).toContain("# Q2 2026 Vendor Risk Audit Evidence Pack");
    expect(md).toContain("**Bundle id:** `audit-2026-q2-vendor-risk`");
    expect(md).toContain("**Creator:** compliance-platform@example.com");
    expect(md).toContain("**Created at:** 2026-05-20T00:00:00Z");
    expect(md).toContain("**Spec version:** `0.1`");
  });

  it("renders purpose / items / signed / expires badges", () => {
    const md = generateReadme(load("manifest.json"));
    expect(md).toContain("🧾 Audit evidence");
    expect(md).toContain("**3** items");
    expect(md).toContain("🔏 signed (ed25519)");
    expect(md).toContain("expires 2027-05-20");
  });

  it("flags expired bundles in the badge line", () => {
    const md = generateReadme(load("minimal-expired.json"));
    expect(md).toContain("⏰ **EXPIRED**");
  });

  it("flags unsigned bundles", () => {
    const md = generateReadme(load("minimal-expired.json"));
    expect(md).toContain("⚠ unsigned");
    expect(md).toContain("🚨 Incident response");
  });

  it("hides the badge line when --hide-badges is set", () => {
    const md = generateReadme(load("manifest.json"), { hideBadges: true });
    expect(md).not.toContain("**3** items");
    expect(md).not.toContain("🔏 signed");
  });

  it("renders Items table with humanized sizes, short hash, anchored ids", () => {
    const md = generateReadme(load("manifest.json"));
    expect(md).toContain("## Items (3)");
    expect(md).toContain(`<a id="item-vendor-soc2-report-2026"></a>\`vendor-soc2-report-2026\``);
    expect(md).toContain("`application/pdf`");
    expect(md).toContain("`a1b2c3d4e5f6…`");
    expect(md).toContain("1.4 MB");
    expect(md).toContain("28.0 KB");
  });

  it("renders total size summary", () => {
    const md = generateReadme(load("manifest.json"));
    expect(md).toContain("Total size: **1.6 MB**.");
  });

  it("renders Items placeholder when bundle has no items", () => {
    const md = generateReadme(load("minimal-expired.json"));
    expect(md).toContain("## Items (0)");
    expect(md).toContain("_No items declared._");
  });

  it("renders Relationships table with predicate emphasis", () => {
    const md = generateReadme(load("manifest.json"));
    expect(md).toContain("## Relationships (2)");
    expect(md).toContain("`compliance-attestation-letter` | **cites** | `vendor-soc2-report-2026`");
    expect(md).toContain("**supersedes**");
  });

  it("renders Relationships placeholder when none", () => {
    const md = generateReadme(load("minimal-expired.json"));
    expect(md).toContain("_No relationships declared._");
  });

  it("renders Provenance with cross-spec URIs", () => {
    const md = generateReadme(load("manifest.json"));
    expect(md).toContain("## Provenance");
    expect(md).toContain("- **Agent Card:** https://example.com/agents/compliance-collector.json");
    expect(md).toContain("- **Tool Card:** https://example.com/tools/drive-fetcher.json");
    expect(md).toContain("- **OTel trace id:** `4bf92f3577b34da6a3ce929d0e0e4736`");
    expect(md).toContain("- **Model:** `claude-sonnet-4-20251001`");
    expect(md).toContain("- **Retrieval query:** vendor SOC2 attestation 2026");
  });

  it("renders Provenance prompt_provenance_uri when present", () => {
    const m = load("manifest.json");
    m.provenance!.prompt_provenance_uri = "https://example.com/prompts/x.json";
    const md = generateReadme(m);
    expect(md).toContain("- **Prompt Provenance:** https://example.com/prompts/x.json");
  });

  it("renders Provenance placeholder when absent", () => {
    const md = generateReadme(load("minimal-expired.json"));
    expect(md).toContain("_No provenance declared._");
  });

  it("renders Signature section with truncated value", () => {
    const md = generateReadme(load("manifest.json"));
    expect(md).toContain("## Signature");
    expect(md).toContain("- **Algorithm:** `ed25519`");
    expect(md).toContain("- **Signer:** compliance-platform@example.com");
    expect(md).toContain("- **Signed at:** 2026-05-20T00:05:00Z");
    expect(md).toContain("- **Value:** `AAAA1111BBBB2222CCCC3333…`");
  });

  it("renders 'unsigned' note when signature absent", () => {
    const md = generateReadme(load("minimal-expired.json"));
    expect(md).toContain("_Bundle is unsigned._");
  });

  it("renders Labels section when labels present", () => {
    const md = generateReadme(load("manifest.json"));
    expect(md).toContain("## Labels");
    expect(md).toContain("- **audit-cycle:** `2026-Q2`");
    expect(md).toContain("- **scope:** `vendor-risk`");
  });

  it("omits Labels section when no labels", () => {
    const md = generateReadme(load("minimal-expired.json"));
    expect(md).not.toContain("## Labels");
  });

  it("uses custom anchor prefix", () => {
    const md = generateReadme(load("manifest.json"), { anchorPrefix: "ev-" });
    expect(md).toContain(`<a id="ev-vendor-soc2-report-2026"></a>`);
  });

  it("handles MB+GB sizes and short sha256 (no prefix)", () => {
    const md = generateReadme({
      evidence_bundle_version: "0.1",
      bundle: { id: "x", subject: "X", creator: "y" },
      items: [
        { id: "huge-vid", path: "v.mp4", media_type: "video/mp4", sha256: "ff00112233445566778899aabbccddeeff00112233445566778899aabbccddee", size_bytes: 2_500_000_000 },
        { id: "tiny", path: "t.txt", media_type: "text/plain", sha256: "sha256:0011223344556677", size_bytes: 12 }
      ]
    });
    expect(md).toContain("2.33 GB");
    expect(md).toContain("12 B");
    expect(md).toContain("`ff0011223344…`");
    expect(md).toContain("`001122334455…`");
  });

  it("treats unknown purpose enum as the raw label", () => {
    const md = generateReadme({
      evidence_bundle_version: "0.1",
      bundle: { id: "x", subject: "X", creator: "y", purpose: "regulatory-submission" },
      items: []
    });
    expect(md).toContain("📋 Regulatory submission");
  });

  it("falls through unknown purpose enum to raw label", () => {
    const md = generateReadme({
      evidence_bundle_version: "0.1",
      bundle: { id: "x", subject: "X", creator: "y", purpose: "weird-purpose" as unknown as "other" },
      items: []
    });
    expect(md).toContain("weird-purpose");
  });

  it("throws on malformed input", () => {
    expect(() => generateReadme(null as unknown as Manifest)).toThrow();
    expect(() => generateReadme({} as Manifest)).toThrow();
    expect(() => generateReadme({ bundle: {} } as unknown as Manifest)).toThrow();
    expect(() => generateReadme({ bundle: { id: "x", subject: "y", creator: "z" }, items: "not-array" } as unknown as Manifest)).toThrow();
  });
});
