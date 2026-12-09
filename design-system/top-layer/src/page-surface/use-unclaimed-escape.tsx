import { type RefObject, useEffect, useRef } from 'react';

import { bind } from 'bind-event-listener';

import { combine } from '../internal/combine';
import { claimEscape } from '../internal/escape-ownership/claim-escape';
import { getNearestContainingLayer } from '../internal/escape-ownership/get-nearest-containing-layer';
import { getOpenLayersTakingEscape } from '../internal/escape-ownership/get-open-layers-taking-escape';
import { hasEscapeOwnerAbove } from '../internal/escape-ownership/has-escape-owner-above';
import { isEscapeToHandle } from '../internal/escape-ownership/is-escape-to-handle';
import { pageSurfaceEscapeAttribute } from '../internal/escape-ownership/page-surface-escape-attribute';
import { useStartOpenOrderTracking } from '../internal/escape-ownership/use-start-open-order-tracking';
import { setAttribute } from '../internal/set-attribute';

type TUseUnclaimedEscapeOptions = {
	/**
	 * Listens only while `true`. Pass the open state of the surface. A missing value (for example
	 * from an unmocked feature gate in a test) binds nothing.
	 */
	isEnabled: boolean;

	/**
	 * Called for an unclaimed Escape. Act on it here (for example set the surface to closed); the
	 * hook closes nothing itself.
	 */
	onEscape: (args: { event: KeyboardEvent }) => void;

	/**
	 * Return `false` to skip `onEscape` for this Escape (for example while a text field has focus).
	 * Runs after the built-in checks: it can skip the call, not cause one. A surface inside an open
	 * layer still takes the Escape, so that layer stays open.
	 */
	shouldHandle?: (args: { event: KeyboardEvent }) => boolean;

	/**
	 * Listen on this element instead of `document`. The hook then calls `onEscape` only while focus
	 * is inside it. The owners above the surface are the same as without `targetRef`.
	 *
	 * Read when `isEnabled` becomes `true`. If the element is not mounted then, nothing is bound.
	 */
	targetRef?: RefObject<HTMLElement | null>;

	/**
	 * The surface element, when it is not the `targetRef` element. Defaults to `targetRef`.
	 *
	 * A layer around the surface (for example a `Dialog` it is in) is below it, so it does not keep
	 * the surface open: the surface takes the Escape with `preventDefault()`, and the layer stays
	 * open. Without a surface element, every open layer keeps the surface open.
	 */
	surfaceRef?: RefObject<HTMLElement | null>;
};

/**
 * `true` when `surface` is inside an open layer that takes Escape.
 */
function isInsideOpenLayer({ surface }: { surface: HTMLElement }): boolean {
	return (
		getNearestContainingLayer({
			element: surface,
			layers: getOpenLayersTakingEscape({ within: surface.ownerDocument }),
		}) !== null
	);
}

/**
 * `true` when the document has an open layer that takes Escape, or a marked page surface.
 */
function hasAnyEscapeOwner({ ownerDocument }: { ownerDocument: Document }): boolean {
	return (
		getOpenLayersTakingEscape({ within: ownerDocument }).length > 0 ||
		ownerDocument.querySelector(`[${pageSurfaceEscapeAttribute}]`) !== null
	);
}

/**
 * `true` when an Escape owner is above the surface. With no surface element, the surface is the
 * whole page, so every owner is inside it, and above it.
 */
function hasEscapeOwnerAboveSurface({
	surface,
	target,
}: {
	surface: HTMLElement | null;
	target: HTMLElement | Document;
}): boolean {
	if (surface) {
		return hasEscapeOwnerAbove({ element: surface });
	}
	return hasAnyEscapeOwner({
		ownerDocument: target instanceof Document ? target : target.ownerDocument,
	});
}

/**
 * Calls `onEscape` for an unclaimed Escape: one that no open layer takes. Use it for a page surface
 * (for example a side panel) that closes on Escape.
 *
 * Not for `Popover` or `Dialog`: the browser and `Dialog` already close them on Escape.
 *
 * A surface outside the top layer needs its own `keydown` listener, which also hears the Escape
 * that closes an open popover or dialog. So this hook calls `onEscape` only for an unclaimed
 * Escape. It does not call `onEscape` when:
 *
 * - `event.defaultPrevented` is `true`: something already handled the Escape.
 * - IME composition is running: the Escape cancels the composition.
 * - `event.repeat` is `true`: a held key closes one surface per key press.
 * - An owner is above the surface (see `hasEscapeOwnerAbove`): an open layer that takes Escape (a
 *   dialog that closes on Escape, an `auto` or `hint` popover such as a tooltip, a `Dialog`, or a
 *   `manual` popover with `useManualLightDismiss`), or a marked page surface. The surface ranks
 *   just above its nearest containing layer (see `surfaceRef`). Outside every layer it is below
 *   every layer. With no surface element it is the whole page, so every owner is above it. The
 *   browser closes an `auto` or `hint` popover after the `keydown`, so it is still open here.
 * - `shouldHandle` returns `false`.
 *
 * Unrelated surfaces outside layers decide independently and can both close. A surface inside an
 * open layer (for example a panel in a `Dialog`) takes the Escape with `preventDefault()`, even
 * when `shouldHandle` returns `false` or the key repeats.
 */
export function useUnclaimedEscape({
	isEnabled,
	onEscape,
	shouldHandle,
	targetRef,
	surfaceRef,
}: TUseUnclaimedEscapeOptions): undefined {
	// Latest callbacks, so the listener does not re-bind each render.
	const onEscapeRef = useRef(onEscape);
	onEscapeRef.current = onEscape;
	const shouldHandleRef = useRef(shouldHandle);
	shouldHandleRef.current = shouldHandle;
	useStartOpenOrderTracking({ isEnabled });

	useEffect(() => {
		if (!isEnabled) {
			return;
		}

		// eslint-disable-next-line @atlaskit/platform/no-direct-document-usage -- page surfaces listen on the document by default
		const target: HTMLElement | Document | null = targetRef ? targetRef.current : document;
		if (!target) {
			return;
		}

		// A manual popover around the surface also listens on `document` and may run first. The mark
		// tells it to leave the Escape to this surface. On an element target this listener runs first
		// anyway.
		const surfaceToMark = target instanceof HTMLElement ? null : (surfaceRef?.current ?? null);

		return combine(
			surfaceToMark
				? setAttribute({ element: surfaceToMark, name: pageSurfaceEscapeAttribute, value: '' })
				: undefined,
			// Target and phase matter. See the listener order in `claim-escape`.
			bind(target, {
				type: 'keydown',
				listener(event: KeyboardEvent) {
					if (!isEscapeToHandle({ event })) {
						return;
					}

					const surface = surfaceRef?.current ?? (target instanceof HTMLElement ? target : null);
					if (hasEscapeOwnerAboveSurface({ surface, target })) {
						return;
					}

					const isInsideLayer = surface !== null && isInsideOpenLayer({ surface });
					// `shouldHandle` runs before `claimEscape()`, so it sees the event as not yet claimed.
					const shouldCallOnEscape =
						!event.repeat && (!shouldHandleRef.current || shouldHandleRef.current({ event }));
					// Take the Escape even on a veto or repeat, so the layer around the surface stays open.
					if (isInsideLayer) {
						claimEscape({ event });
					}
					if (!shouldCallOnEscape) {
						return;
					}

					onEscapeRef.current({ event });
				},
			}),
		);
	}, [isEnabled, surfaceRef, targetRef]);
}
