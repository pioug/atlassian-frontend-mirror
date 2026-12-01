/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	type CSSProperties,
	type Dispatch,
	type ForwardRefExoticComponent,
	type PropsWithoutRef,
	type ReactNode,
	type RefAttributes,
	type SetStateAction,
	useCallback,
	useContext,
	useMemo,
	useRef,
} from 'react';

import { jsx } from '@compiled/react';

import { cssMap } from '@atlaskit/css';
import noop from '@atlaskit/ds-lib/noop';
import type { TLegacyPlacement } from '@atlaskit/top-layer/legacy-placements';
import { fromLegacyPlacement } from '@atlaskit/top-layer/placement-map/index';
import { PopoverSurface } from '@atlaskit/top-layer/popover-surface';
import { createPopoverCloseEvent } from '@atlaskit/top-layer/popover/create-close-event';
import { Popover } from '@atlaskit/top-layer/popover/popover';
import type { TPopoverCloseReason } from '@atlaskit/top-layer/popover/types';
import { useAnchoredPopover } from '@atlaskit/top-layer/use-anchored-popover';
import { useManualLightDismiss } from '@atlaskit/top-layer/use-manual-light-dismiss';

import { getPopupAxisSizes } from '../internal/get-popup-axis-sizes';
import { PopupContentRenderer } from '../internal/popup-content-renderer';
import { PopupModalTopLayer } from '../internal/popup-modal-top-layer';
import { useRoleProps } from '../internal/top-layer-bridge';
import {
	type ContentProps,
	type DialogContentProps,
	type PopupComponentProps,
	type PopupProps,
} from '../types';
import { usePopupAppearance } from '../use-appearance';
import { TriggerRefObjectContext } from './trigger-ref-object-context';

// Top-layer positioning is handled by CSS Anchor Positioning, not inline styles.
const EMPTY_STYLE: CSSProperties = {};

const styles = cssMap({
	// Legacy puts `xcss` on a `border-box` container, so a `width` includes the padding. The
	// wrapper keeps that meaning.
	xcssWrapper: {
		boxSizing: 'border-box',
	},
});

/**
 * Top-layer implementation of the compositional PopupContent.
 *
 * Reads isOpen, id, triggerRef from the legacy compositional Popup context,
 * then renders via @atlaskit/top-layer's Popup compound.
 *
 * Gated behind the `platform-dst-top-layer` feature flag.
 */
export function PopupContentTopLayer({
	xcss,
	children,
	offset: offsetProp,
	onClose,
	testId,
	placement = 'auto',
	fallbackPlacements: _fallbackPlacements,
	popupComponent: PopupContainer,
	// top-layer: initial focus follows `role`. No-op.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	autoFocus: _autoFocus = true,
	shouldFitContainer = false,
	// Keep the explicit `false`. See the note in `popup-top-layer.tsx`.
	shouldFitViewport = false,
	role,
	label,
	titleId,
	isOpen,
	id: providedId,

	// ── No-op props ──
	// top-layer: stacking managed by browser top layer. zIndex is a no-op.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	zIndex: _zIndex,
	// top-layer: always renders in top layer. shouldRenderToParent is a no-op.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	shouldRenderToParent: _shouldRenderToParent,
	// top-layer: CSS Anchor Positioning replaces Popper strategy. No-op.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	strategy: _strategy,
	// top-layer: viewport is the natural boundary. No-op.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	boundary: _boundary,
	// top-layer: viewport is the natural boundary. No-op.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	rootBoundary: _rootBoundary,
	// top-layer: `useManualLightDismiss` replaces the capture-phase click handler.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	shouldUseCaptureOnOutsideClick: _shouldUseCaptureOnOutsideClick,
	// top-layer: focus trapping is role-based. shouldDisableFocusLock is a no-op.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	shouldDisableFocusLock: _shouldDisableFocusLock,
	// top-layer: shouldFlip handled by CSS position-try fallbacks.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	shouldFlip: _shouldFlip,
	// top-layer: `UNSAFE_modal-below-sm` renders a modal `Dialog` below `sm`. See `PopupModalTopLayer`.
	appearance: appearanceProp = 'default',
	// top-layer: GPU acceleration is not applicable.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	shouldDisableGpuAcceleration: _shouldDisableGpuAcceleration,
}: Omit<PopupProps, 'content' | 'trigger'> & {
	// `PopupContent` uses a `children` render prop where legacy `Popup` used `content`.
	children: (props: DialogContentProps) => ReactNode;
	// Legacy popup used Popper-only knob; here it is accepted as a no-op.
	shouldDisableGpuAcceleration?: boolean;
	isOpen: boolean;
	id: string | undefined;
}): ReactNode {
	const { appearance } = usePopupAppearance({ appearance: appearanceProp });
	const isModal = appearance === 'UNSAFE_modal-below-sm';

	/**
	 * Consumer-chosen initial focus target.
	 *
	 * The legacy compositional `PopupContent` surfaced
	 * `setInitialFocusRef` on the content children render prop with a
	 * `Dispatch<SetStateAction<HTMLElement | null>>` signature so it
	 * could be passed as a React `ref` callback. We keep the same shape
	 * for API compatibility, but store the value in a ref. `Popover`
	 * reads it as `initialFocusRef` when it opens. For a role that moves
	 * focus, a target inside the popup takes focus instead of the role
	 * default, and focus moves once. Other roles ignore it.
	 * `autoFocus` has no effect here: role and focus go together. See
	 * `@atlaskit/top-layer` `notes/decisions/role-and-focus.md`.
	 */
	const consumerInitialFocusRef = useRef<HTMLElement | null>(null);
	const setInitialFocusRef = useCallback<Dispatch<SetStateAction<HTMLElement | null>>>((value) => {
		consumerInitialFocusRef.current =
			typeof value === 'function' ? value(consumerInitialFocusRef.current) : value;
	}, []);

	// Placement conversion
	// Legacy `offset` is the popper `[along, away]` tuple; `fromLegacyPlacement`
	// folds it into the new `placement.offset` shape.
	const topLayerPlacement = useMemo(
		() => fromLegacyPlacement({ legacy: placement as TLegacyPlacement, offset: offsetProp }),
		[placement, offsetProp],
	);

	const popoverRef = useRef<HTMLDivElement>(null);
	const anchorRef = useContext(TriggerRefObjectContext);

	// ── onClose bridge ──
	const handleOnClose = useCallback(
		({ reason }: { reason: TPopoverCloseReason }) => {
			if (!onClose) {
				return;
			}

			onClose(createPopoverCloseEvent({ reason }));
		},
		[onClose],
	);

	/**
	 * **Ask first, close second**
	 *
	 * A `manual` popover, so the browser never closes it. An outside press or Escape asks `onClose`,
	 * and the popup hides only when `isOpen` becomes `false`. A press on the trigger does not ask:
	 * the trigger's own click decides. See `@atlaskit/top-layer`
	 * `notes/decisions/wrappers-ask-first-close.md`.
	 */
	// Without `onClose`, nothing can be asked to close the popup. It takes no Escape and no outside
	// press, and stays open until `isOpen` changes.
	const isClosable = Boolean(onClose);
	const triggerRefs = useMemo(() => [anchorRef], [anchorRef]);
	useManualLightDismiss({
		// The modal `Dialog` asks on Escape and a backdrop press itself.
		isOpen: isOpen && isClosable && !isModal,
		popoverRef,
		additionalInsideElementRefs: triggerRefs,
		onClose: handleOnClose,
	});

	// ── Content render-prop bridge ──
	// The args always hold the setter; the `TPopupContent` types decide who can see it.
	const contentProps: DialogContentProps = useMemo(
		() => ({
			isOpen,
			update: noop as ContentProps['update'],
			onClose,
			setInitialFocusRef,
		}),
		[isOpen, onClose, setInitialFocusRef],
	);

	// ── Role mapping ──
	const roleProps = useRoleProps({
		role,
		label,
		titleId,
		initialFocusRef: consumerInitialFocusRef,
	});

	// `isOpen` is included so the anchor positioning effect re-runs when
	// the Popover host element is unmounted/remounted across open cycles.
	useAnchoredPopover({
		anchorRef,
		popoverRef,
		placement: topLayerPlacement,
		// The modal is not anchored.
		isOpen: isOpen && !isModal,
		...getPopupAxisSizes({ shouldFitContainer, shouldFitViewport }),
	});

	// Narrow to ForwardRefExoticComponent so JSX accepts the ref prop.
	// All popupComponent implementations use forwardRef per the PopupComponentProps contract.
	const Container = PopupContainer as
		| ForwardRefExoticComponent<
				PropsWithoutRef<PopupComponentProps> & RefAttributes<HTMLDivElement>
		  >
		| undefined;

	// One surface for both hosts: the `Popover`, or the modal `Dialog` below `sm`.
	const surface = Container ? (
		<Container
			// No `id`: the `Popover` host has it. Passing it here too would put the same `id` on
			// two elements.
			style={EMPTY_STYLE}
			data-placement={placement}
			data-testid={testId}
			// Focusable by script and by a click on empty space inside, so focus
			// stays in the popup; -1 adds no tab stop.
			tabIndex={-1}
			xcss={xcss as PopupComponentProps['xcss']}
			// Forwarded because several in-tree containers key their own
			// `overflow: auto` branch off it.
			shouldFitViewport={shouldFitViewport}
		>
			<PopupContentRenderer render={children} contentProps={contentProps} />
		</Container>
	) : (
		// `PopoverSurface` owns `overflow: auto` and the `box-shadow` on the
		// same element, so it is the scroll container. The wrapper exists only
		// to carry the consumer's `xcss`: `PopoverSurface` exposes no
		// `className` or `xcss` by design, so `xcss` lands on a CHILD of the
		// surface. `width` works there; surface-level declarations apply one
		// level in. Same shape as `../popup-top-layer.tsx`.
		<PopoverSurface>
			<div
				css={styles.xcssWrapper}
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop
				className={xcss}
				data-testid={testId}
			>
				<PopupContentRenderer render={children} contentProps={contentProps} />
			</div>
		</PopoverSurface>
	);

	if (isModal) {
		return (
			<PopupModalTopLayer
				id={providedId}
				isOpen={isOpen}
				label={label}
				titleId={titleId}
				onClose={onClose}
				testId={testId}
			>
				{surface}
			</PopupModalTopLayer>
		);
	}

	return (
		<Popover
			ref={popoverRef}
			// The `Popup` id, so the trigger's `aria-controls` points at the host.
			id={providedId}
			{...roleProps}
			isOpen={isOpen}
			mode="manual"
			shouldAnimate
			placement={topLayerPlacement}
			// Without it, `requestClosePopovers()` cannot close the popup.
			onClose={isClosable ? handleOnClose : undefined}
			testId={testId && `${testId}--container`}
		>
			{surface}
		</Popover>
	);
}
