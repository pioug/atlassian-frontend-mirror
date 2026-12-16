/**
 * The outermost `<svg>` that `element` is inside, or `null` when it is not
 * inside one. An `<svg>` is not inside itself.
 *
 * CSS Anchor Positioning does not resolve an anchor that is inside an `<svg>`.
 * See `svg-anchor-box.tsx`.
 */
export function getOutermostSvg({ element }: { element: Element }): SVGSVGElement | null {
	const svg = element.parentElement?.closest('svg') ?? null;
	if (svg === null) {
		return null;
	}
	return getOutermostSvg({ element: svg }) ?? svg;
}
