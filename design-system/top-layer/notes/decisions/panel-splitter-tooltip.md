# Decision: the side nav panel splitter tooltip is not clamped below the top nav

**Date:** 2026-11-30. **Status:** accepted. Tests updated. No code.

## Problem

`PanelSplitterTooltip` (`navigation-system/src/ui/page-layout/panel-splitter/panel-splitter.tsx`)
keeps the splitter tooltip at least 8px below the top nav. It does this with a rewrite of the inline
`transform` that Popper sets on the legacy tooltip.

With `platform-dst-top-layer-tooltip` on, the tooltip is a native popover with no inline
`transform`, so the rewrite does nothing. When the cursor is at the top of the splitter, the tooltip
is centred on the cursor and covers part of the top nav.

Measured on 30 Nov 2026 in the `resizable-slots` example (Playwright Chromium, Firefox and WebKit;
top nav 48px high). The values are the box of the visible tooltip:

| Cursor                     | Legacy tooltip             | Top-layer tooltip          |
| -------------------------- | -------------------------- | -------------------------- |
| At the top of the splitter | x 330, y 56 (48 + 8)       | x 330, y 23 (cursor − 25)  |
| 400px down the splitter    | x 330, y 423 (cursor − 25) | x 330, y 423 (cursor − 25) |

`platform-dst-top-layer` on or off makes no difference.

## Decision

Accept it. Nothing changes in `PanelSplitterTooltip` or in `@atlaskit/tooltip`. The tests in
`navigation-system/src/__tests__/playwright/side-nav-panel-splitter.spec.tsx` assert both paths.

Not chosen: a clamp for the top-layer tooltip. This tooltip has had a lot of work already. The
difference shows only when the cursor is in the top 33px of the splitter.

## Notes

- The horizontal position does not change. The negative margin on the tooltip container still pulls
  the visible tooltip 6px towards the splitter. But `role="tooltip"` is now on the popover host, and
  the visible tooltip is its `role="presentation"` child, 6px outside the host. A test that reads
  the box of `getByRole('tooltip')` gets x 336, not 330. Read the box of the child.
- When `platform-dst-top-layer-tooltip` is cleaned up, delete the `legacy tooltip` tests and the
  `transform` rewrite in `PanelSplitterTooltip`. The rewrite is dead code then.
