# TO Navigator — RC1 (2026-12-01)
Scope: synthetic Sample corpus only. Preserve existing corpus hierarchy and attribution. Approval to advance candidate recorded; no operational release authorization inferred.

## Verified predecessor evidence
- Functional validation run 51: https://github.com/DocBranton/KC-47A-Tech-Library/actions/runs/46801830524
- Security run 6: https://github.com/DocBranton/KC-47A-Tech-Library/actions/runs/46801443013
- Security run 8: pending at time of preparation.
- Revalidate the exact RC commit before release.

## Candidate configuration
- CGM enabled for synthetic proof of concept, with bounded conversion and source access.
- SI inference disabled; local evidence retrieval remains available.
- AppKit 0.106.0 retained.
- Classic viewer and React workspace retained.
- No live content or credentials in GitHub.

## Acceptance gates
- Commit audited package-lock.json and verify npm ci; no release from an unpinned resolution.
- Green functional and security workflows for the exact candidate.
- Verify AppKit startup, OAuth, identity, app access and endpoint permissions in an approved Databricks environment.
- Review actual ultrawide screenshots; exact portfolio logos and photorealistic hero remain open.
- Confirm source mount is read-only and cache isolated.
- Complete security review, EOL/DAST review, configuration management and explicit deployment authorization.
- Do not turn on inference or import real publications without a separate approved configuration.
