/**
 * **A hidden anchor box for an anchor inside an `<svg>`**
 *
 * CSS Anchor Positioning does not resolve an anchor that is inside an `<svg>`,
 * so the popover would land in the corner of the viewport. Measured: an SVG
 * graphics element (`<rect>`, `<g>`) in Chromium and WebKit, and content in a
 * `<foreignObject>` in Chromium. The outermost `<svg>` does work as an anchor.
 *
 * Placement stays in CSS, with two anchor links:
 *
 * 1. The popover anchors to a hidden box, in place of the real anchor.
 * 2. The box anchors to the outermost `<svg>`, and sits over the real anchor.
 *
 * JavaScript only measures where the anchor is in the `<svg>`, once each time
 * the popover opens. It never places the popover, and it has no scroll or
 * resize listener. The box is in the document only while the popover is open.
 *
 * See `notes/decisions/anchor-inside-svg.md`.
 */
import { bind } from 'bind-event-listener';

import { combine } from '../combine';
import { isNativeElementOpen } from '../is-native-element-open';
import { setStyle } from '../set-style';
import { getExistingAnchorName } from './get-existing-anchor-name';

/**
 * The inset that puts an edge of the box `fraction` of the way across the
 * default anchor: `0` is its top (or left) edge and `1` its bottom (or right).
 */
function getInset({ fraction, axis }: { fraction: number; axis: 'x' | 'y' }): string {
	const [start, end] = axis === 'x' ? ['left', 'right'] : ['top', 'bottom'];
	return `calc(anchor(${start}) * ${1 - fraction} + anchor(${end}) * ${fraction})`;
}

type TSvgAnchorBox = {
	element: HTMLElement;
	cleanup: () => void;
};

/**
 * Creates the hidden box for an anchor that is inside `svg`, to give to the
 * popover as its anchor.
 */
export function createSvgAnchorBox({
	anchor,
	svg,
	popover,
	svgAnchorName,
}: {
	anchor: Element;
	/**
	 * The outermost `<svg>` that `anchor` is inside. See `getOutermostSvg`.
	 */
	svg: SVGSVGElement;
	popover: HTMLElement;
	/**
	 * Written to `svg` when it does not already carry an `anchor-name`.
	 */
	svgAnchorName: string;
}): TSvgAnchorBox {
	const existingSvgAnchorName = getExistingAnchorName({ element: svg });
	// Never removed, like the `anchor-name` on an anchor. See
	// `notes/decisions/anchor-name-lifetime.md`.
	if (existingSvgAnchorName === null) {
		svg.style.setProperty('anchor-name', svgAnchorName);
	}

	const element = svg.ownerDocument.createElement('div');
	element.setAttribute('aria-hidden', 'true');

	// We own the element, so the cleanup that `setStyle` returns is not needed.
	setStyle({
		element,
		styles: [
			{ property: 'position-anchor', value: existingSvgAnchorName ?? svgAnchorName },
			// The box is anchor positioned too. See notes/decisions/position-visibility-always.md.
			{ property: 'position-visibility', value: 'always' },
			// With all four insets set, a margin from a consumer rule would move an edge.
			{ property: 'margin', value: '0' },
			{ property: 'pointer-events', value: 'none' },
		],
	});

	/**
	 * Puts the box in the document, over the anchor. The only measurement: from
	 * here CSS keeps the box on the `<svg>`.
	 */
	function show(): void {
		const anchorRect = anchor.getBoundingClientRect();
		const svgRect = svg.getBoundingClientRect();
		// No layout to measure. The popover cannot be placed either.
		if (svgRect.width === 0 || svgRect.height === 0) {
			return;
		}
		// Each edge is a fraction of the way across the `<svg>`, not a pixel offset.
		// The rects are in viewport pixels, and a transform on an ancestor scales
		// the pixels of the box. Physical edges, as the rects are physical.
		setStyle({
			element,
			styles: [
				// `absolute`, so that the box scrolls with the `<svg>`. In a modal dialog,
				// Firefox does not let the popover anchor to a `fixed` box that is after
				// it in the tree. A `fixed` `<svg>` does not scroll, so its box is `fixed`.
				{
					property: 'position',
					value: getComputedStyle(svg).position === 'fixed' ? 'fixed' : 'absolute',
				},
				{
					property: 'top',
					value: getInset({ fraction: (anchorRect.top - svgRect.top) / svgRect.height, axis: 'y' }),
				},
				{
					property: 'bottom',
					value: getInset({
						fraction: (anchorRect.bottom - svgRect.top) / svgRect.height,
						axis: 'y',
					}),
				},
				{
					property: 'left',
					value: getInset({
						fraction: (anchorRect.left - svgRect.left) / svgRect.width,
						axis: 'x',
					}),
				},
				{
					property: 'right',
					value: getInset({
						fraction: (anchorRect.right - svgRect.left) / svgRect.width,
						axis: 'x',
					}),
				},
			],
		});
		// Beside the `<svg>` and not on `document.body`: a box outside a modal dialog
		// cannot anchor to an `<svg>` inside it.
		svg.after(element);
	}

	function hide(): void {
		element.remove();
	}

	// The popover can already be open when this runs. Then `beforetoggle` has
	// fired, and the listener below would miss it.
	if (isNativeElementOpen({ element: popover })) {
		show();
	}

	return {
		element,
		cleanup: combine(
			bind(popover, {
				type: 'beforetoggle',
				listener(event: ToggleEvent) {
					if (event.newState === 'open') {
						show();
					}
				},
			}),
			// A closed popover needs no box. The host can unmount after its exit
			// with no cleanup of this hook, so do not leave the box in the document.
			bind(popover, {
				type: 'toggle',
				listener(event: ToggleEvent) {
					if (event.newState === 'closed') {
						hide();
					}
				},
			}),
			hide,
		),
	};
}
