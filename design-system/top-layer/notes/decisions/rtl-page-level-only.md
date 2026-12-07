# Decision: right to left is supported at page level only

**Date:** 2026-12-07. **Status:** decided by the user. No code.

## Decision

`@atlaskit/top-layer` supports right to left at page level only: the direction set on `<html>` (and
so on `<body>`). A subtree whose direction differs from the page, for example `<div dir="rtl">` in a
left-to-right page, is not supported. Anchored popovers in such a subtree can sit a few pixels off.

## What happens in such a subtree

Measured on the CSS anchor positioning path with `Popover` and `useAnchoredPopover` (example 112),
1280 x 720, Chromium 143 in CI (probe pipeline #28922884):

- An inline placement (`right-start`) has a 5px gap to its trigger, not 8px. This is true after an
  inline flip and without one.
- A start-aligned block placement (`bottom-start`) sits 5px off its trigger's edge.
- With the same direction set on `<html>` or on `<body>`, the gap is 8px and the edge offset is 0.

WebKit 26 shows the same cause (pipeline #28925380). When `<html>` and `<body>` set opposite
directions, WebKit takes the `<html>` one and Chromium takes the `<body>` one, so a page should not
do that either. Firefox 144 in CI has no CSS anchor positioning. It uses the JavaScript fallback,
which is physical, and gives 8px in every case.

The VR row `flyout-menu-item-default-open-rtl` (`navigation/side-nav-items`) shows the case: its
example puts `dir="rtl"` on a wrapper, so the flyout is 5px from its trigger (x 575..975).

## Why

- `position-area` and `position-try-fallbacks` resolve against the containing block's direction. For
  a top-layer popover, the containing block is the viewport, which takes the page direction (the
  `<body>` direction in Chromium).
- The logical margins (the gap, the viewport padding and the cross-axis shift) resolve against the
  popover's own direction. The popover host inherits it from its DOM parent.
- In a subtree with another direction the two disagree, so the 5px viewport padding can face the
  trigger and the 8px gap can face the viewport.

## Not done

- A JavaScript margin swap when the popover's direction differs from the page's. It fixed Chromium,
  but it is code in the primitive for a rare case, with open gaps in Firefox (not measured on its
  CSS path) and in WebKit (opposite `<html>` and `<body>` directions).
- `self-` keywords in `position-area` and the fallbacks. They move the popover to the other side of
  its trigger in such a subtree, and they change the computed `position-area` string that
  `@atlaskit/spotlight` reads to place its caret.

## What a consumer does

Set the direction on the document (`<html dir="rtl">`), not on a wrapper.
