# TO Navigator

Mock-only development. Configure `CORPUS_DIR` or `CORPUSES_DIR` and `CORPUS_NAME`; keep `CACHE_DIR` outside source content. Existing folder structure and relative references are preserved. Never commit operational technical publications or graphics.

Run `npm install`, `npm test`, then `npm start`. Sample is the default corpus. CGM conversion is disabled by default; do not enable `CGM_ENABLED=1` until the engine is validated. Source CGM references and downloads are retained. Native SVG/raster viewing is independent of CGM conversion.

Synthetic fixtures are not authorized maintenance data. AppKit, SI retrieval and operational validation are outstanding.

The technical evidence panel uses deterministic keyword retrieval (not a model). Body-text indexing is best effort for XML modules up to 4 MiB; larger modules retain metadata search. Index cache format changed to v5. No external service is required.

CGM restoration: interpreter.py, svg.py, geometry.py, palette.py and reader.py restored from upstream. raster.py is now restored; all known internal modules are present. Keep conversion disabled until tests pass. Run `python3 -m unittest discover -s tests_cgm -v` after restoring it. This is a separate validation gate from the Node application tests.

## SI Wingman (experimental)
Retrieval-only research is local to the corpus. Model inference is disabled by default. Enable only in an approved workspace with SI_ENABLED=1, SI_ALLOWED_ENDPOINTS (comma-separated approved endpoint names), DATABRICKS_HOST and a securely injected DATABRICKS_TOKEN. User must select an endpoint and opt in to sending excerpts. Current token-based adapter is not yet validated against Databricks Apps service-principal OAuth; never commit credentials. Endpoint discovery filters to ready allowlisted endpoints. Citation checks verify identifier membership, not factual entailment. No semantic vector search or operational applicability certification is implemented. Use synthetic data only until authorization and runtime security review.

## Security and release gate
Candidate SI gateway prefers Databricks-injected DATABRICKS_CLIENT_ID and DATABRICKS_CLIENT_SECRET with workspace OAuth M2M. DATABRICKS_TOKEN is an explicit fallback only when a client credential pair is absent. Do not configure secrets in source. Service-principal access and endpoint authorization require target-workspace verification. Corpus asset resolution now checks canonical paths and size limits; mount corpus read-only and isolate its derived cache. Model inference and deployed CGM conversion remain disabled until approval. Browser security headers, same-origin checks and concurrent CGM limits are defense-in-depth, not substitutes for authorization or sandboxing. Offline test success does not authorize operational content or deployment. Before release: dependency/SBOM review, SAST, secret and malware scans, authenticated AppKit validation, target identity/authorization and network review, visual acceptance, configuration management and AO decision. No live technical content in GitHub CI.
