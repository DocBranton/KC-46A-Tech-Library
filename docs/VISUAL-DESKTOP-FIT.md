# Portfolio visual contract: VC-MOBILE-01 — Desktop Fit

Status: proposed portfolio standard; first implementation Technical Publications Navigator.

- Desktop workbenches are designed for 3440 × 1440; desktop resizing remains unchanged.
- Phone browsers initially fit a 1920 CSS-pixel desktop canvas to the available width in portrait and landscape. This baseline is intentionally smaller than the design reference to improve readability while retaining desktop columns.
- Use native viewport scaling (meta viewport width=1920, no fixed initial scale or maximum scale). Do not disable native pinch zoom, intercept zoom gestures or transform the application with CSS.
- Preserve navigation ribbon, hero proportions, explorer, content and enabled SI Wingman side by side; do not reflow into a phone-specific stack.
- Preserve handling markings and access controls. Authentication/acknowledgment pages remain device-width for legibility and accessibility; they are not workbenches.
- Fit to width means full horizontal layout, not necessarily every vertical row of long content. Vertical scrolling and zoom/pan remain available.
- Acceptance: 390 × 844 and 844 × 390 mobile emulation, initial viewport fit, no horizontal overflow, desktop column geometry, handling banners, and existing 3440 × 1440 desktop regression. Real iPhone Safari pinch/zoom and orientation must be checked on deployment.
- Native browser scaling is the initial implementation; explicit alternative view modes are deferred until user acceptance. No dependency or data/security boundary change.
