/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	type CSSProperties,
	type Dispatch,
	type FC,
	type ForwardRefExoticComponent,
	Fragment,
	memo,
	type PropsWithoutRef,
	type RefAttributes,
	type SetStateAction,
	useCallback,
	useMemo,
	useRef,
} from 'react';

import { jsx } from '@compiled/react';

import { cssMap } from '@atlaskit/css';
import noop from '@atlaskit/ds-lib/noop';
import MotionPresenceBoundary from '@atlaskit/motion/motion-presence-boundary';
import { getAriaForTrigger } from '@atlaskit/top-layer/get-aria-for-trigger';
import type { TLegacyPlacement } from '@atlaskit/top-layer/legacy-placements';
import { fromLegacyPlacement } from '@atlaskit/top-layer/placement-map/index';
import { PopoverSurface } from '@atlaskit/top-layer/popover-surface';
import { createPopoverCloseEvent } from '@atlaskit/top-layer/popover/create-close-event';
import { Popover } from '@atlaskit/top-layer/popover/popover';
import type { TPopoverCloseReason } from '@atlaskit/top-layer/popover/types';
import { useAnchoredPopover } from '@atlaskit/top-layer/use-anchored-popover';
import { useManualLightDismiss } from '@atlaskit/top-layer/use-manual-light-dismiss';
import { usePopoverId } from '@atlaskit/top-layer/use-popover-id';

import { getPopupAxisSizes } from './internal/get-popup-axis-sizes';
import { getTriggerRole } from './internal/get-trigger-role';
import { PopupContentRenderer } from './internal/popup-content-renderer';
import { PopupModalTopLayer } from './internal/popup-modal-top-layer';
import { useRoleProps } from './internal/top-layer-bridge';
import {
	type ContentProps,
	type DialogContentProps,
	type DialogPopupProps,
	type PopupComponentProps,
	type PopupProps,
	type TriggerProps,
} from './types';
import { usePopupAppearance } from './use-appearance';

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
 * Top-layer implementation of Popup.
 *
 * Replaces the legacy @atlaskit/popup rendering pipeline
 * (Popper.js + Portal + focus-trap + @atlaskit/layering)
 * with the native Popover API + CSS Anchor Positioning via @atlaskit/top-layer.
 *
 * Gated behind the `platform-dst-top-layer` feature flag.
 */
export const PopupTopLayer: FC<DialogPopupProps | PopupProps> = memo(function PopupTopLayer({
	xcss,
	isOpen,
	id: providedId,
	offset: offsetProp,
	testId,
	UNSAFE__disableInitialAutoFocus,
	trigger,
	content,
	onClose: providedOnClose,
	placement = 'auto',
	fallbackPlacements: _fallbackPlacements,
	shouldFlip: _shouldFlip = true,
	popupComponent: PopupContainer,
	// top-layer: initial focus follows `role`. No-op.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	autoFocus: _autoFocus = true,
	shouldFitContainer = false,
	// top-layer: focus returns as the platform returns it (`Popover` with `mode="manual"`), and
	// `false` does not stop it. No-op. To focus another element, focus it in `onClose`.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	shouldReturnFocus: _shouldReturnFocus = true,
	role,
	label,
	titleId,

	// No-op props.
	// These props are accepted for API compatibility but have no effect
	// in the top-layer path. Each is documented with why it is unnecessary.

	// top-layer: stacking managed by browser top layer. zIndex is a no-op.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	zIndex: _zIndex,
	// top-layer: always renders in top layer. shouldRenderToParent is a no-op.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	shouldRenderToParent: _shouldRenderToParent,
	// top-layer: CSS Anchor Positioning replaces Popper strategy. No-op.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	strategy: _strategy,
	// top-layer: Popper.js modifiers not applicable. No-op.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	modifiers: _modifiers,
	// top-layer: viewport is the natural boundary. No-op.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	boundary: _boundary,
	// top-layer: viewport is the natural boundary. No-op.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	rootBoundary: _rootBoundary,
	// top-layer: `useManualLightDismiss` replaces the capture-phase click handler. It listens in the
	// capture phase, and a press must start and end outside.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	shouldUseCaptureOnOutsideClick: _shouldUseCaptureOnOutsideClick,
	// top-layer: focus trapping is role-based. shouldDisableFocusLock is a no-op.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	shouldDisableFocusLock: _shouldDisableFocusLock,
	// top-layer: maps onto `'max-available'`, capping the popup to the space
	// between the trigger and the viewport edge. `PopoverSurface` already owns
	// `overflow: auto`, so the capped surface scrolls.
	//
	// Keep the explicit `false`: `undefined` previously reached an
	// `isEnabled = true` default and silently enabled fitting for every popup
	// that omitted the prop.
	shouldFitViewport = false,
	// top-layer: `UNSAFE_modal-below-sm` renders a modal `Dialog` below `sm`. See `PopupModalTopLayer`.
	appearance: appearanceProp = 'default',
}: DialogPopupProps | PopupProps) {
	const { appearance } = usePopupAppearance({ appearance: appearanceProp });
	const isModal = appearance === 'UNSAFE_modal-below-sm';
	const onClose = providedOnClose ?? noop;
	const triggerRef = useRef<HTMLElement | null>(null);
	// Stable, so the trigger ref is not detached and attached again on every render.
	const setTriggerRef = useCallback((node: HTMLElement | null) => {
		triggerRef.current = node;
	}, []);
	const popoverRef = useRef<HTMLDivElement>(null);

	/**
	 * Consumer-chosen initial focus target.
	 *
	 * The legacy `Popup` surfaced `setInitialFocusRef` on the content
	 * render prop with a `Dispatch<SetStateAction<HTMLElement | null>>`
	 * signature so it could be passed as a React `ref` callback. We
	 * keep the same shape for API compatibility, but store the value in
	 * a ref. `Popover` reads it as `initialFocusRef` when it opens. For a
	 * role that moves focus, a target inside the popup takes focus instead
	 * of the role default, and focus moves once. Other roles ignore it. `autoFocus` has no effect here: role and focus go
	 * together. See `@atlaskit/top-layer` `notes/decisions/role-and-focus.md`.
	 */
	const consumerInitialFocusRef = useRef<HTMLElement | null>(null);
	const setInitialFocusRef = useCallback<Dispatch<SetStateAction<HTMLElement | null>>>((value) => {
		consumerInitialFocusRef.current =
			typeof value === 'function' ? value(consumerInitialFocusRef.current) : value;
	}, []);

	const popoverId = usePopoverId();

	// Placement conversion.
	// Legacy `offset` is the popper `[along, away]` tuple; `fromLegacyPlacement`
	// folds it into the new `placement.offset` shape so it travels with placement.
	const topLayerPlacement = useMemo(
		() => fromLegacyPlacement({ legacy: placement as TLegacyPlacement, offset: offsetProp }),
		[placement, offsetProp],
	);

	useAnchoredPopover({
		anchorRef: triggerRef,
		popoverRef,
		placement: topLayerPlacement,
		// The modal is not anchored.
		isOpen: isOpen && !isModal,
		...getPopupAxisSizes({ shouldFitContainer, shouldFitViewport }),
	});

	// onClose bridge.
	// Translates top-layer's { reason: TPopoverCloseReason } into legacy
	// onClose(event, currentLevel?) by synthesizing DOM events.
	//
	// Focus return: `Popover` returns focus to the opener as the popup hides after Escape or a
	// close from `isOpen`, as the browser does for an `auto` popover. An outside press leaves focus
	// where the user pressed. No manual triggerRef.current?.focus() is needed.
	const handleOnClose = useCallback(
		({ reason }: { reason: TPopoverCloseReason }) => {
			onClose(createPopoverCloseEvent({ reason }));
		},
		[onClose],
	);

	/**
	 * **Ask first, close second**
	 *
	 * Both modes render a `manual` popover, so the browser never closes it. An outside press or Escape
	 * asks `onClose`, and the popup hides only when `isOpen` becomes `false`, as legacy `Popup` did. A
	 * press on the trigger does not ask: the trigger's own click decides.
	 * See `@atlaskit/top-layer` `notes/decisions/wrappers-ask-first-close.md`.
	 */
	// Without `onClose`, nothing can be asked to close the popup. It takes no Escape and no outside
	// press, so a layer around it (for example an inline edit or a modal) gets them, and it stays
	// open until `isOpen` changes.
	const isClosable = Boolean(providedOnClose);
	const triggerRefs = useMemo(() => [triggerRef], []);
	useManualLightDismiss({
		// The modal `Dialog` asks on Escape and a backdrop press itself.
		isOpen: isOpen && isClosable && !isModal,
		popoverRef,
		additionalInsideElementRefs: triggerRefs,
		onClose: handleOnClose,
	});

	// Content render-prop bridge.
	// Legacy content() receives { isOpen, update, setInitialFocusRef, onClose }.
	// update is a no-op because CSS Anchor Positioning self-updates.
	// The args always hold the setter; the `TPopup` types decide who can see it.
	const contentProps: DialogContentProps = useMemo(
		() => ({
			isOpen,
			update: noop as ContentProps['update'],
			onClose,
			setInitialFocusRef,
		}),
		[isOpen, onClose, setInitialFocusRef],
	);

	// Role mapping.
	// Build the role/label props for Popover.
	// Roles requiring accessible names must have label or labelledBy.
	const roleProps = useRoleProps({
		role,
		label,
		titleId,
		initialFocusRef: consumerInitialFocusRef,
	});
	const resolvedPopoverId = providedId ?? popoverId;

	const ariaAttributes = getAriaForTrigger({
		role: getTriggerRole({ role: roleProps.role }),
		isOpen,
		popoverId: resolvedPopoverId,
	});

	// Narrow to ForwardRefExoticComponent so JSX accepts the ref prop.
	// All popupComponent implementations use forwardRef per the PopupComponentProps contract.
	const Container = PopupContainer as
		| ForwardRefExoticComponent<
				PropsWithoutRef<PopupComponentProps> & RefAttributes<HTMLDivElement>
		  >
		| undefined;

	// Map to legacy TriggerProps.
	const triggerProps: TriggerProps = {
		ref: setTriggerRef,
		'aria-controls': ariaAttributes['aria-controls'],
		// `aria-expanded` reflects current open state.
		'aria-expanded': ariaAttributes['aria-expanded'],
		'aria-haspopup': ariaAttributes['aria-haspopup'],
	};

	// One surface for both hosts: the `Popover`, or the modal `Dialog` below `sm`.
	const surface = Container ? (
		<Container
			// No `id`: the `Popover` host has it, and the trigger's `aria-controls` points at
			// the host. Passing it here too would put the same `id` on two elements.
			style={EMPTY_STYLE}
			data-placement={placement}
			data-testid={testId}
			tabIndex={-1}
			xcss={xcss as PopupComponentProps['xcss']}
			// Forwarded because several in-tree containers key their own
			// `overflow: auto` branch off it.
			shouldFitViewport={shouldFitViewport}
		>
			<MotionPresenceBoundary>
				<PopupContentRenderer render={content} contentProps={contentProps} />
			</MotionPresenceBoundary>
		</Container>
	) : (
		// `PopoverSurface` owns `overflow: auto` and the `box-shadow` on the
		// same element, so it is the scroll container. The wrapper exists only
		// to carry the consumer's `xcss`: `PopoverSurface` exposes no
		// `className` or `xcss` by design, so `xcss` lands on a CHILD of the
		// surface. `width` works there; surface-level declarations apply one
		// level in. Same shape as `compositional/popup-content-top-layer.tsx`.
		<PopoverSurface>
			<div
				css={styles.xcssWrapper}
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop
				className={xcss}
				data-testid={testId}
			>
				<MotionPresenceBoundary>
					<PopupContentRenderer render={content} contentProps={contentProps} />
				</MotionPresenceBoundary>
			</div>
		</PopoverSurface>
	);

	// The trigger stays the first child, so it does not remount when the viewport crosses `sm`.
	if (isModal) {
		return (
			<Fragment>
				{trigger(triggerProps)}
				<PopupModalTopLayer
					id={resolvedPopoverId}
					isOpen={isOpen}
					label={label}
					titleId={titleId}
					onClose={providedOnClose}
					testId={testId}
				>
					{surface}
				</PopupModalTopLayer>
			</Fragment>
		);
	}

	return (
		<Fragment>
			{trigger(triggerProps)}
			<Popover
				ref={popoverRef}
				id={resolvedPopoverId}
				{...roleProps}
				UNSAFE__disableInitialAutoFocus={UNSAFE__disableInitialAutoFocus}
				isOpen={isOpen}
				mode="manual"
				// Without it, `requestClosePopovers()` cannot close the popup.
				onClose={isClosable ? handleOnClose : undefined}
				shouldAnimate
				placement={topLayerPlacement}
				testId={testId && `${testId}--container`}
			>
				{surface}
			</Popover>
		</Fragment>
	);
});
