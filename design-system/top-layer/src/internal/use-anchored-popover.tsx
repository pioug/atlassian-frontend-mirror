/**
 * Positioning AND anchor-relative sizing for top-layer popovers. Anchors an
 * ELEMENT; to anchor a viewport coordinate, use `useAnchoredPopoverAtPoint`.
 *
 * There are two runtime paths. Each is a function that applies its styles and
 * returns the cleanup: CSS Anchor Positioning in `./anchor-positioning`, and the
 * JavaScript fallback in `./javascript-fallback`. The hook picks the path ONCE,
 * at the top of the effect, and passes it to positioning, sizing and margins.
 *
 * See `notes/architecture/positioning.md` and
 * `notes/decisions/fit-available-space.md`.
 */
import { type RefObject, useMemo } from 'react';

import { useId } from '@atlaskit/ds-lib/use-id';
import { useLayoutEffect } from '@atlaskit/ds-lib/use-layout-effect';

import { applyAnchorPositioning } from './anchor-positioning/apply-anchor-positioning';
import { getOutermostSvg } from './anchor-positioning/get-outermost-svg';
import { createSvgAnchorBox } from './anchor-positioning/svg-anchor-box';
import {
	getAnchoredPopoverSizeDeclarations,
	type TAnchorSizeValues,
	type TPopoverAxisSize,
	type TPopoverWritingMode,
} from './anchored-popover-size';
import { combine } from './combine';
import { isOverlapPlacement } from './is-overlap-placement';
import { applyJavaScriptFallbackPositioning } from './javascript-fallback/apply-javascript-fallback-positioning';
import {
	resolvePlacement,
	type TAnchoredPlacementOptions,
	type TPlacement,
	type TResolvedPlacement,
} from './resolve-placement';
import { supportsAnchorPositioning } from './supports-anchor-positioning';
import { supportsAnchorSize } from './supports-anchor-size';

/**
 * Maps the popover to the adjacent side it would mostly extend toward in overlap placement.
 */
function getAdjacentFallbackPlacement(placement: TResolvedPlacement): TPlacement {
	if (!isOverlapPlacement(placement)) {
		return placement;
	}
	return { ...placement, edge: placement.edge === 'overlap-end' ? 'start' : 'end' };
}

/**
 * Which way the popover's inline axis runs. Maps every physical measurement below
 * onto a logical axis: the viewport unit of each cap and the anchor's measured
 * size. A style read, not a layout read, so it is cheap enough to do for every
 * popover.
 */
function getPopoverWritingMode({ popover }: { popover: HTMLElement }): TPopoverWritingMode {
	// `String()` because not every test environment implements `writing-mode`.
	const writingMode = String(getComputedStyle(popover).writingMode);
	const isVertical = writingMode.startsWith('vertical') || writingMode.startsWith('sideways');
	return isVertical ? 'vertical' : 'horizontal';
}

/**
 * Measured stand-in for `anchor-size(self-*)`, used wherever `anchor-size()` is
 * not: the JavaScript fallback, and browsers with anchor positioning but no
 * `anchor-size()`.
 *
 * `offsetWidth` / `offsetHeight` are physical, so the axis is picked from the
 * POPOVER's `writing-mode`. Deliberately not memoized: a cached anchor size is a
 * stale one. Runs once per effect, not per frame.
 */
function measureAnchorSize({
	anchor,
	writingMode,
}: {
	anchor: HTMLElement;
	writingMode: TPopoverWritingMode;
}): TAnchorSizeValues {
	if (writingMode === 'vertical') {
		return { inline: `${anchor.offsetHeight}px`, block: `${anchor.offsetWidth}px` };
	}
	return { inline: `${anchor.offsetWidth}px`, block: `${anchor.offsetHeight}px` };
}

const NO_ANCHOR_SIZE: TAnchorSizeValues = { inline: null, block: null };

const CSS_ANCHOR_SIZE: TAnchorSizeValues = {
	inline: 'anchor-size(self-inline)',
	block: 'anchor-size(self-block)',
};

/**
 * The anchor size that the size declarations use:
 *
 * - `NO_ANCHOR_SIZE` when no size rule reads the anchor size.
 * - `CSS_ANCHOR_SIZE` (`anchor-size()` references) when the browser supports them.
 * - Otherwise, the anchor size measured in pixels.
 */
function getAnchorSize({
	anchor,
	writingMode,
	needsAnchorSize,
	canUseAnchorSize,
}: {
	anchor: HTMLElement;
	writingMode: TPopoverWritingMode;
	needsAnchorSize: boolean;
	canUseAnchorSize: boolean;
}): TAnchorSizeValues {
	if (!needsAnchorSize) {
		return NO_ANCHOR_SIZE;
	}
	if (canUseAnchorSize) {
		return CSS_ANCHOR_SIZE;
	}
	return measureAnchorSize({ anchor, writingMode });
}

function isAnchorRelative({ size }: { size: TPopoverAxisSize }): boolean {
	return size === 'match-anchor' || size === 'min-anchor';
}

/**
 * The `anchor-name` written to an anchor that does not already carry one, as a
 * CSS `<dashed-ident>`. `useId()` is the same source as every other id in the
 * design system, including the popover's own `id` that `aria-controls` and
 * `popovertarget` point at. So it is unique exactly where those are, and collides
 * exactly where they do. See `useAnchoredPopover` for the one case that needs the
 * host's help.
 *
 * `@atlaskit/ds-lib`'s `useId` already swaps React's `:` and `«»` for `_`. The
 * replace covers a host `identifierPrefix`, which may carry characters a
 * `<dashed-ident>` cannot.
 */
function useNewAnchorName(): string {
	const id = useId();
	return useMemo(() => `--anchor-${id.replace(/[^A-Za-z0-9_-]/g, '_')}`, [id]);
}

/**
 * A referentially stable, fully resolved placement variant, so a new inline
 * `placement` object on each render does not re-run the effect.
 */
function useStablePlacement({
	placement,
}: {
	placement: TAnchoredPlacementOptions;
}): TResolvedPlacement {
	const { axis, edge, align, offset } = resolvePlacement({ placement });
	const { gap, crossAxisShift } = offset;
	const { value, direction } = crossAxisShift;
	return useMemo<TResolvedPlacement>(
		() => ({ axis, edge, align, offset: { gap, crossAxisShift: { value, direction } } }),
		[axis, edge, align, gap, value, direction],
	);
}

/**
 * Exported so `useAnchoredPopoverAtPoint` can forward the options it does not own.
 */
export type TAnchoredPopoverOptions = {
	/**
	 * The element to position against. The ref OBJECT must be referentially stable,
	 * as the effect depends on it. `.current` may be `null` on the first render.
	 */
	anchorRef: RefObject<HTMLElement | null>;
	/**
	 * `false` means "do not position": the hook applies nothing and touches no DOM,
	 * so another strategy can own the popover. Defaults to `true`.
	 *
	 * A disabled hook holds no `setStyle` snapshot, which is what lets a consumer
	 * call this AND `useAnchoredPopoverAtPoint` on one popover with COMPLEMENTARY
	 * values. Two enabled hooks nest their snapshots, and React unwinds them in
	 * commit order rather than write order, so a stale inline value can survive.
	 */
	isEnabled?: boolean;
	/**
	 * Element being positioned. May be unmounted between opens; see `isOpen`.
	 */
	popoverRef: RefObject<HTMLElement | null>;
	/**
	 * Where the popover sits relative to the anchor. Both adjacent and overlap
	 * placements support `offset.gap` and `offset.crossAxisShift`. The sizing
	 * rules require a placement object. Its fields are optional.
	 */
	placement: TAnchoredPlacementOptions;
	/**
	 * Re-runs the effect across open cycles, so styles and listeners follow the live
	 * host element through a remount.
	 */
	isOpen: boolean;
	/**
	 * How wide the popover is. Defaults to `'content'`: the natural width, so a
	 * popover too wide for the space beside its anchor slides to a roomier side
	 * rather than wrapping into it. Both axes take the same four values under the
	 * same rules. See `TPopoverAxisSize` in `anchored-popover-size.tsx`.
	 */
	inlineSize?: TPopoverAxisSize;
	/**
	 * The block-axis twin of `inlineSize`, so `'max-available'` caps the HEIGHT.
	 */
	blockSize?: TPopoverAxisSize;
	/**
	 * Leaves `inline-size` to the popover element's own styles, skipping
	 * `TPopoverAxisSize` rule 4. With a `'content'` inline size it also leaves
	 * `max-inline-size` to them, with no viewport cap, so the element's own
	 * `max-width` applies. For an element that the consumer owns and may have
	 * given its own `width` or `max-width`, for example in `@atlaskit/popper`'s
	 * imperative `createPopper` adapter. Leave this `false` when you position an
	 * unstyled `Popover` host.
	 */
	shouldPreserveInlineSize?: boolean;
	/**
	 * Forces the JavaScript positioning fallback, so it can be exercised in any
	 * environment.
	 *
	 * @internal Testing only. Also switches sizing to measured pixels, because
	 * `anchor-size()` has no anchor to resolve against without `position-anchor`.
	 */
	forceFallbackPositioning?: boolean;
};

/**
 * Positions and sizes a popover relative to an anchor. Owns every inline style on
 * the popover host: where it goes, how big it is relative to its anchor, and the
 * margins that keep it clear of the anchor and the viewport edge. It knows nothing
 * about visibility or animation, with one exception: the hidden box of an anchor
 * inside an `<svg>` stays for the exit of the popover (see `createSvgAnchorBox`).
 * Compose it with `Popover`.
 *
 * On modern browsers the browser handles flipping via CSS Anchor Positioning;
 * otherwise it falls back to measured `position: fixed` coordinates, re-run on
 * scroll and resize.
 *
 * `inlineSize` and `blockSize` both default to `'content'`. Two rules are
 * surprising: fitting one axis also fits an axis left on `'content'`, and fitting
 * either axis floors the placement axis. See `TPopoverAxisSize`.
 *
 * **Several React roots on one page.** The `anchor-name` this hook writes to an
 * anchor that has none comes from `useId()`, like every other id in the design
 * system. `useId()` is unique within a root; across roots it is unique for
 * client-rendered roots but NOT for roots that hydrate the same markup, where it
 * is derived from tree position. Two anchors carrying one name resolve to the last
 * in tree order, so a popover can attach to another root's trigger. A host that
 * hydrates more than one root must give each a distinct `identifierPrefix` (on
 * `hydrateRoot` and the matching server render). That is already required for the
 * popover's own `id`, which `aria-controls` and `popovertarget` point at, and for
 * every `aria-*` id the design system creates. A bundle with two copies of
 * `react-dom` has the same exposure for client-rendered roots.
 *
 * @example Position a popover below its trigger
 * ```tsx
 * const triggerRef = useRef<HTMLButtonElement>(null);
 * const popoverRef = useRef<HTMLDivElement>(null);
 *
 * useAnchoredPopover({
 *   anchorRef: triggerRef,
 *   popoverRef,
 *   placement: { axis: 'block', edge: 'end' },
 *   isOpen,
 * });
 * ```
 *
 * @example Match the trigger's width and keep the popover on screen
 * ```tsx
 * // What `<Popup shouldFitContainer shouldFitViewport>` maps to.
 * useAnchoredPopover({
 *   anchorRef: triggerRef,
 *   popoverRef,
 *   placement: { axis: 'block', edge: 'end' },
 *   isOpen,
 *   inlineSize: 'match-anchor',
 *   blockSize: 'max-available',
 * });
 * ```
 *
 * @example Expand an inline editor over its field
 * ```tsx
 * useAnchoredPopover({
 *   anchorRef: fieldRef,
 *   popoverRef,
 *   isOpen,
 *   placement: { axis: 'block', edge: 'overlap-start', align: 'start' },
 *   inlineSize: 'min-anchor',
 * });
 * // Match the first editor row to the field height; put actions below that row.
 * ```
 *
 * @example Switch to a cursor position mid-mount
 * ```tsx
 * // Complementary `isEnabled`, so exactly one hook owns the popover.
 * const shared = { popoverRef, placement, isOpen };
 *
 * useAnchoredPopover({ ...shared, anchorRef: triggerRef, isEnabled: !mousePosition });
 * useAnchoredPopoverAtPoint({
 *   ...shared,
 *   isEnabled: Boolean(mousePosition),
 *   getPoint: () => mousePositionRef.current,
 * });
 * ```
 */
export function useAnchoredPopover({
	anchorRef,
	popoverRef,
	placement,
	isOpen,
	isEnabled = true,
	inlineSize = 'content',
	blockSize = 'content',
	shouldPreserveInlineSize = false,
	forceFallbackPositioning = false,
}: TAnchoredPopoverOptions): void {
	// Stable for the life of the hook instance, so it follows a replacement anchor
	// element (the point hook remounts its `<div>`).
	const fallbackAnchorName = useNewAnchorName();

	const stablePlacement = useStablePlacement({ placement });

	useLayoutEffect(() => {
		if (!isEnabled) {
			return;
		}

		const anchor = anchorRef.current;
		const popover = popoverRef.current;
		if (!anchor || !popover) {
			return;
		}

		const isOverlap = isOverlapPlacement(stablePlacement);
		const canUseCssPositioning = !forceFallbackPositioning && supportsAnchorPositioning();
		const canUseAnchorSize = canUseCssPositioning && supportsAnchorSize();
		// Overlap uses the adjacent fallback if native sizing is unavailable.
		const isUsingCssAnchorPositioning = isOverlap ? canUseAnchorSize : canUseCssPositioning;

		const isFitting = inlineSize === 'max-available' || blockSize === 'max-available';
		const writingMode = getPopoverWritingMode({ popover });
		const needsAnchorSize =
			isAnchorRelative({ size: inlineSize }) ||
			isAnchorRelative({ size: blockSize }) ||
			(!isOverlap && isFitting && isUsingCssAnchorPositioning);
		const anchorSize = getAnchorSize({ anchor, writingMode, needsAnchorSize, canUseAnchorSize });
		const sizeStyles = getAnchoredPopoverSizeDeclarations({
			placement: stablePlacement,
			inlineSize,
			blockSize,
			isUsingCssAnchorPositioning,
			anchorSize,
			writingMode,
			shouldPreserveInlineSize,
		});

		if (isUsingCssAnchorPositioning) {
			const positioning = {
				popover,
				placement: stablePlacement,
				sizeStyles,
				hasCrossAxisPadding: !isAnchorRelative({
					size: stablePlacement.axis === 'block' ? inlineSize : blockSize,
				}),
				fallbackAnchorName,
			};

			const svg = getOutermostSvg({ element: anchor });
			// Not inside an `<svg>`: the anchor is its own CSS anchor.
			if (svg === null) {
				return applyAnchorPositioning({ ...positioning, anchor });
			}

			// CSS cannot resolve an anchor inside an `<svg>`, so the popover anchors to a
			// hidden box over the anchor. See `createSvgAnchorBox`.
			const svgAnchorBox = createSvgAnchorBox({
				anchor,
				svg,
				popover,
				svgAnchorName: `${fallbackAnchorName}-svg`,
			});
			return combine(
				applyAnchorPositioning({ ...positioning, anchor: svgAnchorBox.element }),
				svgAnchorBox.cleanup,
			);
		}

		return applyJavaScriptFallbackPositioning({
			anchor,
			popover,
			placement: getAdjacentFallbackPlacement(stablePlacement),
			sizeStyles,
		});
	}, [
		isEnabled,
		anchorRef,
		popoverRef,
		stablePlacement,
		inlineSize,
		blockSize,
		shouldPreserveInlineSize,
		fallbackAnchorName,
		forceFallbackPositioning,
		isOpen,
	]);
}
