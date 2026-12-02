# TO Navigator

Mock-only development. Configure `CORPUS_DIR` or `CORPUSES_DIR` and `CORPUS_NAME`; keep `CACHE_DIR` outside source content. Existing folder structure and relative references are preserved. Never commit operational technical publications or graphics.

Run `npm install`, `npm test`, then `npm start`. Sample is the default corpus. CGM conversion is disabled by default; do not enable `CGM_ENABLED=1` until remaining cgmkit/raster.py dependency is restored and the engine is validated. Source CGM references and downloads are retained. Native SVG/raster viewing is independent of CGM conversion.

Synthetic fixtures are not authorized maintenance data. AppKit, SI retrieval and operational validation are outstanding.

The technical evidence panel uses deterministic keyword retrieval (not a model). Body-text indexing is best effort for XML modules up to 4 MiB; larger modules retain metadata search. Index cache format changed to v5. No external service is required.

CGM restoration: interpreter.py, svg.py, geometry.py, palette.py and reader.py restored from upstream. raster.py remains unavailable; do not enable conversion. Run `python3 -m unittest discover -s tests_cgm -v` after restoring it. This is a separate validation gate from the Node application tests.
