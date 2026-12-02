# Portfolio visual contract: VC-MOBILE-01 — Desktop Fit

Status: proposed portfolio standard; first implementation Technical Publications Navigator.

- Desktop workbenches are designed for 3440 × 1440; desktop resizing remains unchanged.
- Phone browsers initially fit a 1920 CSS-pixel desktop canvas to the available width in portrait and landscape. This baseline is intentionally smaller than the design reference to improve readability while retaining desktop columns.
- Use the shared early-loading desktop-fit.js controller. On coarse-pointer touch devices it sets a 1920-pixel layout viewport, explicit device-width/canvas initial scale, minimum scale 0.1 and maximum scale 5. On desktop retain width=device-width, initial-scale=1. Only changes in physical screen width reset fit; no gesture interception or CSS transforms.
- Preserve navigation ribbon, hero proportions, explorer, content and enabled SI Wingman side by side; do not reflow into a phone-specific stack.
- Preserve handling markings and access controls. Authentication/acknowledgment pages remain device-width for legibility and accessibility; they are not workbenches.
- Fit to width means full horizontal layout, not necessarily every vertical row of long content. Vertical scrolling and zoom/pan remain available.
- Acceptance: isolated Chromium and WebKit tests, then integrated Chromium tests at 390 × 844 and 844 × 390 mobile emulation, initial viewport fit, no horizontal overflow, desktop column geometry, handling banners, and existing 3440 × 1440 desktop regression. Real iPhone Safari pinch/zoom and orientation must be checked on deployment.
- Native browser scaling is the initial implementation; explicit alternative view modes are deferred until user acceptance. No dependency or data/security boundary change.
