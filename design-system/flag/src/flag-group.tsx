/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import {
	Children,
	type ReactElement,
	type ReactNode,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';

import { css, cssMap, jsx } from '@compiled/react';
import { bind } from 'bind-event-listener';

import type UIAnalyticsEvent from '@atlaskit/analytics-next/UIAnalyticsEvent';
import { useAnalyticsEvents } from '@atlaskit/analytics-next/useAnalyticsEvents';
import { getDocument } from '@atlaskit/browser-apis';
import { cssMap as cssMapAK, cx } from '@atlaskit/css';
import noop from '@atlaskit/ds-lib/noop';
import { useLayoutEffect } from '@atlaskit/ds-lib/use-layout-effect';
import Motion from '@atlaskit/motion/entering/motion';
import ExitingPersistence from '@atlaskit/motion/exiting-persistence';
import { useExitingPersistence } from '@atlaskit/motion/exiting-persistence/use-exiting-persistence';
import SlideIn from '@atlaskit/motion/slide-in';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import Portal from '@atlaskit/portal/portal';
import { Box } from '@atlaskit/primitives/compiled/box';
// eslint-disable-next-line @atlaskit/ui-styling-standard/no-atlaskit-theme
import { layers } from '@atlaskit/theme/constants';
import { token } from '@atlaskit/tokens';
import { DialogAwarePortal } from '@atlaskit/top-layer/dialog-aware-portal';
import { useUnclaimedEscape } from '@atlaskit/top-layer/page-surface/use-unclaimed-escape';
import { Popover } from '@atlaskit/top-layer/popover/popover';
import VisuallyHidden from '@atlaskit/visually-hidden/visually-hidden';

import { defaultFlagGroupContext } from './internal/default-flag-group-context';
import { FlagGroupContext, type FlagGroupAPI } from './internal/flag-group-context';

type FlagGroupProps = {
	/**
	 * ID attribute used for DOM selection.
	 */
	id?: string;
	/**
	 * Describes the specific role of this FlagGroup for users viewing the page with a screen reader (defaults to `Flag notifications`).
	 */
	label?: string;
	/**
	 * Describes the specific tag on which the screen reader text will be rendered (defaults to `h2`).
	 */
	// eslint-disable-next-line @repo/internal/react/consistent-props-definitions
	labelTag?: React.ElementType;
	/**
	 * Flag elements to be displayed.
	 */
	children?: Array<ReactElement> | ReactElement | null | boolean;
	/**
	 * Handler which will be called when a Flag's dismiss button is clicked.
	 * Receives the id of the dismissed Flag as a parameter.
	 */
	onDismissed?: (id: number | string, analyticsEvent: UIAnalyticsEvent) => void;
	/**
	 * Controls whether the flag group is rendered inline within its parent component or in a portal at the document root.
	 * `true` renders the flag group in the DOM node closest to the trigger
	 * `false` renders the flag group in React.Portal
	 * Defaults to `false`.
	 */
	shouldRenderToParent?: boolean;
};

// transition: none is set on first-of-type to prevent a bug in Firefox
// that causes a broken transition
const groupStyles = cssMap({
	root: {
		width: 400,
		position: 'absolute',
		insetBlockEnd: 0,
		transition: 'transform 350ms ease-in-out',
		'@media (max-width: 560px)': {
			width: '100vw',
		},
	},
	first: {
		transform: 'translate(0,0)',
		transition: 'none',
		zIndex: 5,
	},
	second: {
		zIndex: 4,
	},
	nth: {
		animationDuration: '0ms',
		transform: 'translateX(0) translateY(100%) translateY(16px)',
	},
	hidden: {
		visibility: 'hidden',
	},
});

// transition: none is set on first-of-type to prevent a bug in Firefox
// that causes a broken transition
const groupStylesNew = cssMapAK({
	root: {
		position: 'absolute',
		insetBlockEnd: 0,
		transition: token('motion.flag.reposition'),
		width: '400px',
		// @ts-expect-error -- cssMap only accepts standard breakpoints.
		'@media (max-width: 560px)': {
			width: '100vw',
		},
	},
	first: {
		transform: 'translate(0,0)',
		// @ts-expect-error -- Flag stacking uses zIndex 5, which is outside the cssMap zIndex scale.
		zIndex: 5,
	},
	second: {
		transform: 'translateY(100%) translateY(16px)',
		// @ts-expect-error -- Flag stacking uses zIndex 4, which is outside the cssMap zIndex scale.
		zIndex: 4,
	},
	nth: {
		transform: 'translateY(200%) translateY(32px)',
	},
	hidden: {
		visibility: 'hidden',
	},
});

// Transform needed to push up while 1st flag is leaving
// Exiting time should match the exiting time of motion so is halved
const dismissAllowedStyles = css({
	// eslint-disable-next-line @atlaskit/design-system/no-nested-styles, @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&& + *': {
		transitionDuration: '175ms',
	},
});

// Top layer only: the `dismissAllowedStyles` duration, for the flag after the first one.
const secondFlagTransitionStyles = css({
	transitionDuration: '175ms',
});

const flagGroupContainerStyles = css({
	position: 'fixed',
	zIndex: 'flag',
	insetBlockEnd: token('space.600'),
	insetInlineStart: token('space.600'),
	// TODO: Use new breakpoints
	// eslint-disable-next-line @atlaskit/design-system/no-nested-styles
	'@media (max-width: 560px)': {
		insetBlockEnd: 0,
		insetInlineStart: 0,
	},
});

// When rendering in top layer, z-index is redundant (top layer stacks above everything).
// Override to avoid leaving an explicit z-index on the container.
const flagGroupContainerStylesTopLayer = css({
	zIndex: 'initial',
});

/**
 * The id of the first flag, the one that Escape dismisses, or `null` when it has no id.
 */
function getFirstFlagId({
	children,
}: {
	children: FlagGroupProps['children'];
}): number | string | null {
	const firstFlag = Array.isArray(children) ? children.find(Boolean) : children;
	if (!firstFlag || typeof firstFlag !== 'object') {
		return null;
	}

	const id = (firstFlag as ReactElement<{ id?: number | string | null }>).props?.id;
	if (id === undefined || id === null || id === '') {
		return null;
	}
	return id;
}

/**
 * Top layer only. When a modal closes, `DialogAwarePortal` moves its flags out of it, and they
 * remount. A dismissed flag would then play its exit again from the start and show again. So a flag
 * that mounts while it is exiting renders nothing and ends its exit at once.
 */
function EndExitOnMove({ children }: { children: ReactNode }): ReactNode {
	const { isExiting, onFinish } = useExitingPersistence();
	const [isMovedWhileExiting] = useState(isExiting);
	const onFinishRef = useRef(onFinish);
	onFinishRef.current = onFinish;

	useLayoutEffect(() => {
		if (isMovedWhileExiting) {
			onFinishRef.current?.();
		}
	}, [isMovedWhileExiting]);

	return isMovedWhileExiting ? null : children;
}

/**
 * Top layer only. Each flag gets its own host element, so that the portal location is decided for
 * a flag at the point it is opened, and not when the first flag is opened. A flag that shows while
 * a modal is open renders inside the modal (see `DialogAwarePortal`). The first flag's host (the
 * newest one from `FlagsProvider`) has the group `id` and label.
 */
function TopLayerFlagHost({
	id,
	label,
	labelTag: LabelTag,
	children,
}: {
	id?: string;
	label?: string;
	labelTag: React.ElementType;
	children: ReactNode;
}): JSX.Element {
	return (
		<DialogAwarePortal>
			<EndExitOnMove>
				<Popover mode="manual" isOpen={true}>
					<div
						id={id}
						css={[flagGroupContainerStyles, flagGroupContainerStylesTopLayer]}
						data-vc-oob
					>
						{label === undefined ? null : (
							<VisuallyHidden>
								<LabelTag>{label}</LabelTag>
							</VisuallyHidden>
						)}
						{children}
					</div>
				</Popover>
			</EndExitOnMove>
		</DialogAwarePortal>
	);
}

/**
 * __Flag group__
 *
 * A flag group is used to group a set of related flags, with entry and exit animations.
 *
 * - [Examples](https://atlassian.design/components/flag/flag-group/examples)
 * - [Code](https://atlassian.design/components/flag/flag-group/code)
 */
export const FlagGroup = (props: FlagGroupProps): JSX.Element => {
	const {
		id,
		label = 'Flag notifications',
		labelTag: LabelTag = 'h2',
		shouldRenderToParent = false,
		children,
		onDismissed = noop,
	} = props;

	const hasFlags = Array.isArray(children) ? children.length > 0 : Boolean(children);

	const useTopLayer = fg('platform-dst-top-layer');

	const dismissFlagContext: FlagGroupAPI = useMemo(
		() => ({
			onDismissed: onDismissed,
			isDismissAllowed: true,
		}),
		[onDismissed],
	);

	// Keep a stable reference to the latest children, dismiss handler, and
	// analytics creator so the keydown listener never reads stale closures.
	const { createAnalyticsEvent } = useAnalyticsEvents();
	const latestRef = useRef<{
		children: FlagGroupProps['children'];
		onDismissed: FlagGroupProps['onDismissed'];
		createAnalyticsEvent: typeof createAnalyticsEvent;
	}>({ children, onDismissed, createAnalyticsEvent });
	latestRef.current = { children, onDismissed, createAnalyticsEvent };

	// Accessibility (JRACLOUD-97876): allow keyboard-only and assistive
	// technology users to dismiss the topmost (and only dismissable) flag with
	// the Escape key, without having to tab through the entire page to reach
	// the dismiss button. Behaviour is gated behind a feature flag so it can
	// be rolled out and validated incrementally.
	useEffect(() => {
		if (!hasFlags || useTopLayer) {
			return;
		}

		const doc = getDocument();
		if (!doc) {
			return;
		}

		const timeoutIds = new Set<ReturnType<typeof setTimeout>>();
		const unbind = bind(doc, {
			type: 'keydown',
			listener: (event: KeyboardEvent) => {
				if (event.key !== 'Escape' || event.defaultPrevented) {
					return;
				}

				const currentChildren = latestRef.current.children;
				const firstFlag = Array.isArray(currentChildren)
					? currentChildren.find(Boolean)
					: currentChildren;

				if (!firstFlag || typeof firstFlag !== 'object') {
					return;
				}

				const id = (firstFlag as ReactElement).props?.id;
				if (id === undefined || id === null || id === '') {
					return;
				}

				const analyticsEvent = latestRef.current.createAnalyticsEvent({
					action: 'dismissed',
					actionSubject: 'flag',
					attributes: { dismissedVia: 'keyboardShortcut', key: 'Escape' },
				});

				const timeoutId = setTimeout(() => {
					timeoutIds.delete(timeoutId);
					if (event.defaultPrevented) {
						return;
					}

					event.preventDefault();
					latestRef.current.onDismissed?.(id, analyticsEvent);
				});
				timeoutIds.add(timeoutId);
			},
			options: { capture: true },
		});

		return () => {
			unbind();
			timeoutIds.forEach(clearTimeout);
			timeoutIds.clear();
		};
	}, [hasFlags, useTopLayer]);

	// Top layer: a layer above the flags (a popup, tooltip or modal) takes the Escape first. No
	// `surfaceRef`, so every open layer is above the flags. The flag hosts are `manual` popovers
	// that do not take Escape, so they do not keep the flags open.
	useUnclaimedEscape({
		isEnabled: hasFlags && useTopLayer,
		onEscape: ({ event }) => {
			const id = getFirstFlagId({ children: latestRef.current.children });
			if (id === null) {
				return;
			}

			// Take the Escape, so a second flag group or a later listener leaves it: one press, one
			// action. No deferral: the hook has already found no layer above the flags.
			event.preventDefault();
			latestRef.current.onDismissed?.(
				id,
				latestRef.current.createAnalyticsEvent({
					action: 'dismissed',
					actionSubject: 'flag',
					attributes: { dismissedVia: 'keyboardShortcut', key: 'Escape' },
				}),
			);
		},
	});

	const renderChildren = () => {
		return children && typeof children === 'object'
			? Children.map(children, (flag: ReactElement, index: number) => {
					const isDismissAllowed = index === 0;

					const item = fg('platform-dst-motion-uplift') ? (
						<Box
							xcss={cx(
								groupStylesNew.root,
								index === 0 && groupStylesNew.first,
								index === 1 && groupStylesNew.second,
								index >= 2 && groupStylesNew.nth,
								index >= 3 && groupStylesNew.hidden,
							)}
							data-vc-oob
						>
							<Motion
								enteringAnimation={token('motion.flag.enter')}
								exitingAnimation={token('motion.flag.exit')}
							>
								<FlagGroupContext.Provider
									value={
										// Only the first flag should be able to be dismissed.
										isDismissAllowed ? dismissFlagContext : defaultFlagGroupContext
									}
								>
									{flag}
								</FlagGroupContext.Provider>
							</Motion>
						</Box>
					) : (
						<SlideIn
							enterFrom="left"
							fade="inout"
							duration="medium"
							animationTimingFunction="ease-in"
						>
							{({ className, ref }) => (
								<div
									css={[
										groupStyles.root,
										index === 0 && groupStyles.first,
										index === 1 && groupStyles.second,
										index >= 1 && groupStyles.nth,
										index >= 2 && groupStyles.hidden,
										isDismissAllowed && dismissAllowedStyles,
										// Each flag has its own host on top layer, so `dismissAllowedStyles` cannot
										// reach the next flag as a sibling.
										useTopLayer && index === 1 && secondFlagTransitionStyles,
									]}
									// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
									className={className}
									ref={ref}
									data-vc-oob
								>
									<FlagGroupContext.Provider
										value={
											// Only the first flag should be able to be dismissed.
											isDismissAllowed ? dismissFlagContext : defaultFlagGroupContext
										}
									>
										{flag}
									</FlagGroupContext.Provider>
								</div>
							)}
						</SlideIn>
					);

					if (!useTopLayer) {
						return item;
					}
					return (
						<TopLayerFlagHost
							id={index === 0 ? id : undefined}
							label={index === 0 ? screenReaderLabel : undefined}
							labelTag={LabelTag}
						>
							{item}
						</TopLayerFlagHost>
					);
				})
			: false;
	};

	// When the keyboard dismiss shortcut is available, surface it to assistive
	// technology users via the existing visually-hidden landmark heading so they
	// know they can press Escape to dismiss the topmost flag.
	const screenReaderLabel = `${label}. Press Escape to dismiss.`;

	if (useTopLayer) {
		// A modal dialog makes everything outside it inert, popovers too. So a flag that shows while
		// a modal or drawer is open renders inside the topmost one. A modal that opens later covers
		// it. When its modal closes, the flag moves: it animates in, and its timer starts again.
		// `ExitingPersistence` keeps a flag, and its host, mounted while it exits.
		return <ExitingPersistence>{renderChildren()}</ExitingPersistence>;
	}

	const flags = (
		<div id={id} css={flagGroupContainerStyles} data-vc-oob>
			{hasFlags ? (
				<VisuallyHidden>
					<LabelTag>{screenReaderLabel}</LabelTag>
				</VisuallyHidden>
			) : null}

			<ExitingPersistence>{renderChildren()}</ExitingPersistence>
		</div>
	);

	return shouldRenderToParent ? flags : <Portal zIndex={layers.flag()}>{flags}</Portal>;
};

/* eslint-disable-next-line @repo/internal/deprecations/deprecation-ticket-required -- VOLTC-139 tracks removal of this deprecated default export shim. */
/**
 * @deprecated Use `import { FlagGroup } from '@atlaskit/flag/flag-group'` instead.
 */
// eslint-disable-next-line @atlaskit/volt-strict-mode/no-multiple-exports -- VOLTC-139 tracks removal of this deprecated default export shim.
export default FlagGroup;
