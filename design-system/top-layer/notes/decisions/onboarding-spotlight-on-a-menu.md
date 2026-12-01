# Decision: a deprecated onboarding spotlight on a menu item

**Date:** 2026-11-27. **Status:** accepted. Re-baseline at rollout. No code.

## Problem

Some products point a deprecated `@atlaskit/onboarding` spotlight at an item in an open menu: the
post-office export flyout and help-center VA reporting (VR rows M31, and the help-center row of
M32). With the gate on, three things change:

- The menu sits above the spotlight blanket. All its items look bright and take clicks, and the menu
  hides the highlighted copy of the target.
- A press on the spotlight's OK button also closes the menu. Legacy kept the menu open.
- Focus moves to OK when the spotlight opens.

Why the menu is above the blanket: `SpotlightDialog` renders `<Popper>`, and with the gate on
`Popper` renders `PopperTopLayer`, so the dialog goes to the top layer. The blanket
(`spotlight-manager.tsx`, `Portal` with z-index 700) and the target copy (`spotlight-inner.tsx`,
`Portal` with z-index 701) stay in z-index portals, under the top layer.

We measured copies of the product components (same props) in the platform workbench, in Chrome 158
and Chromium 143, with the gate on and off. We did not measure the real products, and we did not
find the Jira host of the export target. The onboarding example `106-spotlight-dropdown` shows the
same OK press closing its menu.

## Decision

Accept it for the deprecated package. Each product moves its spotlight to `@atlaskit/spotlight`
before its own rollout. Nothing changes in `@atlaskit/onboarding` or the other design system
packages. Re-baseline the rows at rollout.

Not chosen:

- Put the onboarding blanket and target copy in the top layer too. This changes every onboarding
  consumer, and the plan is not to invest in onboarding ("Phase 1" in
  [../migrations/popper-migration.md](../migrations/popper-migration.md)).
- Re-baseline only, with no product move. The OK press still closes the menu.

## Notes

- The investigation report is `I27.json` in `top-layer-flag-on-all-tests-notes/investigators-27nov/`
  (outside the repo).
