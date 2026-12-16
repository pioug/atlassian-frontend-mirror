import { snapshot } from '@af/visual-regression';

import {
	VrAnchorInSvgAligned,
	VrAnchorInSvgDialog,
	VrAnchorInSvgFlip,
	VrAnchorInSvgJsFallback,
	VrAnchorInSvgMatchAnchor,
	VrAnchorInSvgNested,
	VrAnchorInSvgPlacements,
	VrAnchorInSvgScaledAncestor,
	VrAnchorInSvgShape,
	VrAnchorInSvgTransformed,
	VrAnchorInSvgTwoTriggers,
} from '../../examples/89-vr-popover-anchor-in-svg.vr.ap';

const opts = { drawsOutsideBounds: true } as const;

// An anchor inside an `<svg>` is not a CSS anchor. Without the hidden anchor box every popover
// below sits in the top-left corner of the viewport. See `notes/decisions/anchor-inside-svg.md`.

// A trigger in a `<foreignObject>`
snapshot(VrAnchorInSvgPlacements, { ...opts, description: 'anchor-in-svg-placements' });
snapshot(VrAnchorInSvgAligned, { ...opts, description: 'anchor-in-svg-aligned' });
snapshot(VrAnchorInSvgFlip, { ...opts, description: 'anchor-in-svg-flip' });
snapshot(VrAnchorInSvgMatchAnchor, { ...opts, description: 'anchor-in-svg-match-anchor' });
snapshot(VrAnchorInSvgTwoTriggers, { ...opts, description: 'anchor-in-svg-two-triggers' });

// An SVG shape as the anchor
snapshot(VrAnchorInSvgShape, { ...opts, description: 'anchor-in-svg-shape' });

// Where the hidden anchor box is mounted
snapshot(VrAnchorInSvgDialog, { ...opts, description: 'anchor-in-svg-dialog' });
snapshot(VrAnchorInSvgScaledAncestor, { ...opts, description: 'anchor-in-svg-scaled-ancestor' });
snapshot(VrAnchorInSvgNested, { ...opts, description: 'anchor-in-svg-nested' });
snapshot(VrAnchorInSvgTransformed, { ...opts, description: 'anchor-in-svg-transformed' });

// Browsers with no CSS Anchor Positioning
snapshot(VrAnchorInSvgJsFallback, { ...opts, description: 'anchor-in-svg-js-fallback' });
