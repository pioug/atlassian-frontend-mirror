import React, {
	type ReactNode,
	type RefObject,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';

import MotionPresenceBoundary from '@atlaskit/motion/motion-presence-boundary';
import { Popover } from '@atlaskit/top-layer/popover/popover';
import type { TPopoverCloseReason } from '@atlaskit/top-layer/popover/types';
import {
	type TAnchorPoint,
	useAnchoredPopoverAtPoint,
} from '@atlaskit/top-layer/use-anchored-popover-at-point';
import { useManualLightDismiss } from '@atlaskit/top-layer/use-manual-light-dismiss';

import { CARD_GAP_PX } from '../styled';

// Below its anchor and start-aligned (`bottom-start`), `CARD_GAP_PX` away: at a cursor point, that
// puts the card where the legacy cursor offset put it.
const placement = {
	axis: 'block',
	edge: 'end',
	align: 'start',
	offset: { gap: CARD_GAP_PX },
} as const;

type TPopoverRole = NonNullable<React.ComponentProps<typeof Popover>['role']>;
type TRoleRequiringName = 'dialog' | 'alertdialog' | 'menu';

type TRoleProps =
	| { role: TRoleRequiringName; label: string }
	| { role: TRoleRequiringName; labelledBy: string }
	| { role: Exclude<TPopoverRole, TRoleRequiringName> | undefined; label: string | undefined };

/**
 * The role and name of the layer, mapped as `@atlaskit/popup` maps them on the top layer. A role
 * that needs a name is applied only with one: the `role` prop asks for `label` or `titleId`.
 */
function getRoleProps({
	role,
	label,
	titleId,
}: {
	role: string | undefined;
	label: string | undefined;
	titleId: string | undefined;
}): TRoleProps {
	if (role === 'dialog' || role === 'alertdialog' || role === 'menu') {
		if (titleId) {
			return { role, labelledBy: titleId };
		}
		if (label) {
			return { role, label };
		}
		return { role: undefined, label };
	}
	return { role: role as Exclude<TPopoverRole, TRoleRequiringName> | undefined, label };
}

type HoverCardPointPopoverProps = {
	children: ReactNode;
	/**
	 * Where the card opens. Read once per open.
	 */
	getPoint: () => TAnchorPoint | null;
	isOpen: boolean;
	label?: string;
	/**
	 * Asks the card to close: an outside press or Escape.
	 */
	onClose: () => void;
	/**
	 * Called when something outside the card scrolls while the card is open.
	 */
	onOutsideScroll: () => void;
	role?: string;
	testId: string;
	titleId?: string;
	/**
	 * The trigger. A press on it is not an outside press.
	 */
	triggerRef: RefObject<HTMLElement | null>;
};

/**
 * The hover card on the top layer, anchored at the cursor point.
 *
 * `@atlaskit/popup` can only anchor to its trigger, so the legacy cursor offset becomes margins that
 * the browser does not count when it keeps a layer on screen. A point anchor needs no offset, so
 * the browser can keep the card inside the viewport.
 */
export const HoverCardPointPopover = ({
	children,
	getPoint,
	isOpen,
	label,
	onClose,
	onOutsideScroll,
	role,
	testId,
	titleId,
	triggerRef,
}: HoverCardPointPopoverProps): React.JSX.Element => {
	const popoverRef = useRef<HTMLDivElement>(null);

	// Positioning turns on when the card opens and stays on after a close until the exit animation
	// ends, so the card keeps its place while it animates out. The point hook reads `getPoint` each
	// time positioning turns on: once per open.
	const [isPositioned, setIsPositioned] = useState(false);
	useEffect(() => {
		if (isOpen) {
			setIsPositioned(true);
		}
	}, [isOpen]);
	const handleExitFinish = useCallback(() => setIsPositioned(false), []);
	useAnchoredPopoverAtPoint({
		popoverRef,
		placement,
		isOpen,
		isEnabled: isOpen || isPositioned,
		getPoint,
	});

	// A point anchor is a place in the window: after a scroll it no longer points at the link. Any
	// scroll outside the card counts, as the link can be in any scroll container.
	useEffect(() => {
		if (!isOpen) {
			return;
		}
		const handleScroll = (event: Event) => {
			if (event.target instanceof Node && popoverRef.current?.contains(event.target)) {
				return;
			}
			onOutsideScroll();
		};
		const options = { capture: true, passive: true };
		window.addEventListener('scroll', handleScroll, options);
		return () => window.removeEventListener('scroll', handleScroll, options);
	}, [isOpen, onOutsideScroll]);

	const handleClose = useCallback(
		(_args: { reason: TPopoverCloseReason }) => {
			onClose();
		},
		[onClose],
	);
	const insideElementRefs = useMemo(() => [triggerRef], [triggerRef]);
	useManualLightDismiss({
		isOpen,
		popoverRef,
		additionalInsideElementRefs: insideElementRefs,
		onClose: handleClose,
	});

	return (
		<Popover
			ref={popoverRef}
			{...getRoleProps({ role, label, titleId })}
			isOpen={isOpen}
			mode="manual"
			onClose={handleClose}
			onExitFinish={handleExitFinish}
			shouldAnimate
			placement={placement}
			testId={`${testId}--container`}
			// The card opens on hover, so it does not take focus when it opens, also with a dialog role.
			// The legacy path does the same with `autoFocus={false}`.
			UNSAFE__disableInitialAutoFocus
		>
			{/*
				TODO(top-layer): data-placement is deprecated. Only tests read this fixed value, so remove
				it with those checks.
			*/}
			<div data-testid={testId} data-placement="bottom-start" tabIndex={-1}>
				<MotionPresenceBoundary>{children}</MotionPresenceBoundary>
			</div>
		</Popover>
	);
};
