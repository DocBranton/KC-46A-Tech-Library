# Air Force Databricks application portfolio — Visual Contract VC-01
Status: adopted design requirement; reference implementation in Technical Publications Navigator.
Reference shell: DocBranton/idea-forge-II. Scope: every portfolio application and every user-visible route, including legacy viewers and dialogs, before operational acceptance.

## Information handling banner
- Approved CUI environment: CUI, white bold centered text, #753CA3, 24px, full viewport width, persistent top and bottom; non-dismissible.
- All environments use the same purple #753CA3 banner, irrespective of content. Synthetic-only development displays CUI — DEMONSTRATION ONLY · NO CUI AUTHORIZED, explicitly distinguishing a demonstration from an operational marking.
- Unknown/unverified configuration: HANDLING STATUS NOT VERIFIED · DO NOT ENTER CUI; same purple background, explicit warning. Do not interpret a banner as authorization.
- Resolve status on the server from controlled deployment configuration, not user preferences, URL parameters, browser storage or client-supplied headers. The release authority validates the configured environment and content scope. Changes require configuration management and release evidence.
- Keep header, Navigator, workspace and SI Wingman offsets consistent. Do not hide banners under dialogs, scrollable panels or fullscreen presentations. Preserve original document markings and dissemination restrictions. Do not treat CUI as a classification level.
- Do not enable CUI processing, model inference, content imports, or external services solely because a banner is present. Commercial PoC stays synthetic only.
- Acceptance: verify both banners, exact label, fixed positioning, readable contrast, viewport reflow, browser reload, unknown configuration, spoofing resistance, legacy routes and dialogs. Include 3440×1440 and 1366×768 checks. Verify operational CUI environment separately with the authorizing authority.

Official basis: https://www.dodcui.mil/Home/Marking-Tips-for-CUI-Documents/Web-Pages/ (banner required on approved CUI websites; no prescribed color). The universal purple color in every environment, two persistent viewport bands and 24px height are portfolio design choices. The operational marking remains controlled by the authorized deployment configuration.

## Reference implementation
Technical Publications Navigator React workspace initially implements VC-01. Legacy viewer and top-layer illustration dialogs must be addressed before claiming complete application-wide compliance. Other repositories require adoption and validation separately.
