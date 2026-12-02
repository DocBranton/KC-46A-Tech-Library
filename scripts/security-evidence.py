"""Fail closed on missing reports, scan errors, or findings above configured gates."""
import hashlib
import json
import os
from pathlib import Path

root = Path("evidence")
checks = {
    "python": ("PYTHON_RESULT", ["python-sbom.cdx.json", "python-resolved.txt", "python-audit.json"]),
    "npm": ("NPM_RESULT", ["npm-audit.json"]),
    "sast": ("SAST_RESULT", ["semgrep.json"]),
    "secrets": ("SECRETS_RESULT", ["gitleaks.json"]),
    "config": ("CONFIG_RESULT", ["trivy.json"]),
    "malware": ("MALWARE_RESULT", ["clamav.txt"]),
}
results = {}
for name, (env, reports) in checks.items():
    missing = [p for p in reports if not (root / p).is_file() or not (root / p).stat().st_size]
    outcome = os.getenv(env, "missing")
    results[name] = {"outcome": outcome, "missing_reports": missing,
                     "passed": outcome == "success" and not missing}
required = ["commit.txt", "tree.txt", "run.txt", "node-sbom.cdx.json", "package-lock.json"]
missing = [p for p in required if not (root / p).is_file() or not (root / p).stat().st_size]
passed = not missing and all(x["passed"] for x in results.values())
manifest = {"gate_passed": passed, "checks": results, "missing_required": missing,
            "files": {p.name: hashlib.sha256(p.read_bytes()).hexdigest()
                      for p in sorted(root.iterdir()) if p.is_file() and p.name != "manifest.json"}}
(root / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
print(json.dumps({"gate_passed": passed, "checks": results, "missing_required": missing}, indent=2))
raise SystemExit(0 if passed else 1)
