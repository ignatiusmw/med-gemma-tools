#!/usr/bin/env python3
"""Overwrite previously leaked Pages paths with no-store stubs."""
import os
import sys

STUBS = [
    ".antigravity/rules.md",
    ".antigravity/skills/litert-medgemma-hybrid/SKILL.md",
    ".antigravity/skills/monetization-paywall/SKILL.md",
    ".antigravity/skills/non-samd-compliance/SKILL.md",
    ".antigravity/skills/viral-export-loops/SKILL.md",
    ".antigravity/workflows/audit-conversion-and-privacy.md",
    ".antigravity/workflows/deploy-zero-cost.md",
    ".antigravity/workflows/ship-monetized-module.md",
    "GOALS.md",
    "PLAN.md",
    "README.md",
    "docs/notes-12-07-001.md",
    "worker/license-gate.js",
    "worker/wrangler.toml",
    ".github/workflows/deploy.yml",
    ".assetsignore",
]


def main():
    stage = sys.argv[1]
    extra = []
    for rel in STUBS:
        path = os.path.join(stage, rel)
        os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
        with open(path, "w", encoding="utf-8") as fh:
            fh.write("Not found\n")
        extra.append(f"/{rel}\n  Cache-Control: no-store\n  X-Robots-Tag: noindex\n")
    with open(os.path.join(stage, "_headers"), "a", encoding="utf-8") as fh:
        fh.write("\n" + "".join(extra))


if __name__ == "__main__":
    main()
