/**
 * @jsxRuntime classic
 * @jsx jsx
 * @jsxFrag React.Fragment
 */
import React, { useId } from 'react';
import { createPortal, flushSync } from 'react-dom';

import { bind } from 'bind-event-listener';
// eslint-disable-next-line @atlaskit/design-system/no-third-party-focus-traps -- existing usage from before this rule was added
import type { FocusTrap, Options as FocusTrapOptions } from 'focus-trap';
// eslint-disable-next-line @atlaskit/design-system/no-third-party-focus-traps -- existing usage from before this rule was added
import createFocusTrap from 'focus-trap';
import rafSchedule from 'raf-schd';

import { cssMap, jsx } from '@atlaskit/css';
import { akEditorFloatingPanelZIndex } from '@atlaskit/editor-shared-styles/constants';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { Position } from './utils';
import { calculatePlacement, calculatePosition, findOverflowScrollParent } from './utils';
import { validatePosition } from './validatePosition';

const styles = cssMap({
	scrollAnchor: {
		position: 'absolute',
		insetBlockStart: 0,
		insetInlineStart: 0,
		width: 0,
		height: 0,
	},
	anchored: {
		// The scroll origin can be offscreen while the menu is visible.
		positionVisibility: 'always',
		// Give the anchored menu its own layer so Chromium clears the scroll translation
		// when the menu detaches from the anchor and sticks to the top.
		willChange: 'transform',
	},
	// Clip the portal in viewport coordinates. Its zero-height box cannot intercept clicks.
	clipLayer: {
		position: 'fixed',
		insetBlockStart: 0,
		insetInline: 0,
		height: 0,
	},
});

// Keep the anchor where Popup would render without a portal, outside the editable document.
function ScrollAnchor({ anchorRef }: { anchorRef: React.RefObject<HTMLSpanElement> }) {
	const id = useId();
	return (
		<span
			aria-hidden="true"
			ref={anchorRef}
			css={styles.scrollAnchor}
			style={{ anchorName: `--editor-popup-${id.replace(/:/gu, '')}` }}
		/>
	);
}

export interface Props {
	absoluteOffset?: Position;
	// The alignments are using the same placements from Popper
	// https://popper.js.org/popper-documentation.html#Popper.placements
	alignX?: 'left' | 'right' | 'center' | 'end';
	alignY?: 'top' | 'bottom' | 'start';
	allowOutOfBounds?: boolean; // Allow to correct position elements inside table: https://product-fabric.atlassian.net/browse/ED-7191
	/** `null` should only be used if we provide enough context to screen readers to exclude aria-label attribute */
	ariaLabel?: string | null;
	boundariesElement?: HTMLElement;
	children?: React.ReactNode;
	/** Follow the target and clip a body portal vertically to its scroll containers. */
	clipToScrollParents?: boolean;
	fitHeight?: number;
	fitWidth?: number;
	/** Enable focus trap to contain the user's focus within the popup */
	focusTrap?: boolean | FocusTrapOptions;
	forcePlacement?: boolean;
	/** Hide the popup while its visibility target is fully outside the visible viewport. */
	hideWhenTargetOutOfView?: boolean;
	// Minimum distance (in px) the popup can be from the edge of its offset
	// parent. Defaults to 1. Increase to add breathing room between the popup
	// and the viewport/scrollbar on narrow viewports.
	minPopupMargin?: number;
	mountTo?: HTMLElement;
	// horizontal offset, vertical offset
	offset?: number[];
	onPlacementChanged?: (placement: [string, string]) => void;
	/** Return isSticky when the popup should stay pinned instead of following its scroll anchor. */
	onPositionCalculated?: (position: Position) => Position & { isSticky?: boolean };
	onTargetVisibilityChanged?: (isVisible: boolean) => void;
	// Move focus here if needed to run after focus trap teardown
	onUnmount?: () => void;
	preventOverflow?: boolean;
	rect?: DOMRect;
	/** Mount children after the popup has its initial coordinates behind platform-dst-new-menu. */
	renderChildrenWhenPositioned?: boolean;
	role?: string;
	scrollableElement?: HTMLElement;
	shouldRenderPopup?: (position: Position) => boolean;
	stick?: boolean;
	style?: React.CSSProperties;
	target?: HTMLElement;
	/** Element whose viewport visibility controls the popup. Defaults to `target`. */
	visibilityTarget?: HTMLElement;
	zIndex?: number;
}

export interface State {
	anchorName?: string;
	clipPath?: string;
	// Popup Html element reference
	popup?: HTMLElement;
	position?: Position;
	targetVisible: boolean;
	validPosition: boolean;
}

// Ignored via go/ees005
// eslint-disable-next-line @repo/internal/react/no-class-components
export default class Popup extends React.Component<Props, State> {
	scrollElement: undefined | false | HTMLElement;
	private clippingParents?: HTMLElement[];
	private scrollAnchor = React.createRef<HTMLSpanElement>();
	private reportedTargetVisibility?: boolean;
	private unbindScroll?: () => void;
	private unbindAncestorScroll?: () => void;
	private targetVisibilityObserver?: IntersectionObserver;
	rafIds: Set<number> = new Set();
	static defaultProps: {
		allowOutOfBound: boolean;
		offset: number[];
	} = {
		offset: [0, 0],
		allowOutOfBound: false,
	};

	state: State = {
		targetVisible: true,
		validPosition: true,
	};

	private popupRef: React.MutableRefObject<HTMLElement | null> = React.createRef<HTMLDivElement>();

	private focusTrap?: FocusTrap;

	private placement: [string, string] = ['', ''];

	/**
	 * Calculates new popup position
	 */
	private calculatePosition(props: Props, popup?: HTMLElement) {
		const {
			target,
			fitHeight,
			fitWidth,
			boundariesElement,
			minPopupMargin,
			offset,
			onPositionCalculated,
			onPlacementChanged,
			alignX,
			alignY,
			stick,
			forcePlacement,
			allowOutOfBounds,
			rect,
			preventOverflow,
			absoluteOffset,
		} = props;

		if (!target || !popup) {
			return {};
		}

		const placement = calculatePlacement(
			target,
			// eslint-disable-next-line @atlaskit/platform/no-direct-document-usage -- Existing Popup positioning fallback; keep unchanged for safety.
			boundariesElement || document.body,
			fitWidth,
			fitHeight,
			alignX,
			alignY,
			forcePlacement,
			preventOverflow,
		);

		if (onPlacementChanged && this.placement.join('') !== placement.join('')) {
			onPlacementChanged(placement);
			this.placement = placement;
		}

		const calculatedPosition = calculatePosition({
			placement,
			popup,
			// A fixed popup has no offsetParent. Its clipping layer shares the viewport origin.
			positioningParent:
				props.clipToScrollParents && props.mountTo ? popup.parentElement : undefined,
			target,
			stick,
			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			offset: offset!,
			allowOutOfBounds,
			rect,
			// eslint-disable-next-line @atlaskit/platform/no-direct-document-usage -- Existing Popup positioning fallback; keep unchanged for safety.
			boundariesElement: boundariesElement || document.body,
			minPopupMargin,
			scrollableElement: stick ? this.scrollElement : undefined,
		});
		const { isSticky, ...position }: Position & { isSticky?: boolean } =
			onPositionCalculated?.(calculatedPosition) ?? calculatedPosition;

		if (typeof position.top !== 'undefined' && absoluteOffset?.top) {
			position.top = position.top + absoluteOffset.top;
		}

		if (typeof position.bottom !== 'undefined' && absoluteOffset?.bottom) {
			position.bottom = position.bottom + absoluteOffset.bottom;
		}

		if (typeof position.right !== 'undefined' && absoluteOffset?.right) {
			position.right = position.right + absoluteOffset.right;
		}

		if (typeof position.left !== 'undefined' && absoluteOffset?.left) {
			position.left = position.left + absoluteOffset.left;
		}

		const validPosition = validatePosition(target);
		if (!this.clippingParents?.length || position.top === undefined) {
			return { position, validPosition };
		}

		let top = -Infinity;
		let bottom = Infinity;
		for (const parent of this.clippingParents) {
			const bounds = parent.getBoundingClientRect();
			top = Math.max(top, bounds.top);
			bottom = Math.min(bottom, bounds.bottom);
		}

		// Chromium can skip painting a popup first anchored far outside the scrollport.
		// Keep it clipped at a stable position until the paste comes back into view.
		if (
			position.top >= bottom ||
			(position.top < top && position.top + popup.offsetHeight <= top)
		) {
			return { position: { ...position, top: 0 }, validPosition, clipPath: 'inset(0)' };
		}

		// Let the browser scroll the portal with the editor. Their relative offset stays
		// constant during normal scrolling, so no per-frame React commit is necessary.
		// Sticky menus and browsers without CSS anchors keep their viewport coordinates.
		const anchor = this.scrollAnchor.current;
		let anchorName: string | undefined;
		if (
			anchor?.style.anchorName &&
			!isSticky &&
			this.scrollElement &&
			this.scrollElement.contains(anchor) &&
			'positionAnchor' in popup.style &&
			'positionVisibility' in popup.style
		) {
			anchorName = anchor.style.anchorName;
			position.top = Math.ceil(position.top - anchor.getBoundingClientRect().top);
		}

		return { position, validPosition, anchorName, clipPath: `inset(${top}px -100vw ${-bottom}px)` };
	}

	private updatePosition(props = this.props, state = this.state) {
		const { popup } = state;
		const { position, validPosition, clipPath, anchorName } = this.calculatePosition(props, popup);

		if (position && validPosition) {
			const previousPosition = this.state.position;
			if (
				previousPosition &&
				previousPosition.top === position.top &&
				previousPosition.right === position.right &&
				previousPosition.bottom === position.bottom &&
				previousPosition.left === position.left &&
				this.state.anchorName === anchorName &&
				this.state.clipPath === clipPath &&
				this.state.validPosition === validPosition
			) {
				return;
			}

			flushSync(() => {
				this.setState({
					position,
					anchorName,
					clipPath,
					validPosition,
				});
			});
		}
	}

	private setTargetVisibility = (targetVisible: boolean): void => {
		if (targetVisible !== this.state.targetVisible) {
			if (!targetVisible) {
				// Let consumers preserve focus before the popup becomes hidden.
				this.reportTargetVisibility(targetVisible);
				this.focusTrap?.pause();
				this.setState({ targetVisible });
				return;
			}

			// Reveal the popup before consumers restore focus to its contents.
			this.setState({ targetVisible }, () => {
				if (this.props.focusTrap) {
					this.focusTrap?.unpause();
				}
				this.reportTargetVisibility(targetVisible);
			});
			return;
		}

		this.reportTargetVisibility(targetVisible);
	};

	private reportTargetVisibility = (targetVisible: boolean): void => {
		if (targetVisible !== this.reportedTargetVisibility) {
			this.reportedTargetVisibility = targetVisible;
			this.props.onTargetVisibilityChanged?.(targetVisible);
		}
	};

	private initTargetVisibilityObserver(): void {
		const { hideWhenTargetOutOfView, target, visibilityTarget } = this.props;
		const observedTarget = visibilityTarget ?? target;

		this.targetVisibilityObserver?.disconnect();
		this.targetVisibilityObserver = undefined;

		if (
			!hideWhenTargetOutOfView ||
			!isExperimentEnabled('platform_editor_popup_target_visibility')
		) {
			if (!this.state.targetVisible) {
				this.setTargetVisibility(true);
			}
			return;
		}

		this.reportedTargetVisibility = undefined;
		const IntersectionObserverConstructor =
			observedTarget?.ownerDocument.defaultView?.IntersectionObserver;
		if (!IntersectionObserverConstructor || !observedTarget) {
			this.setTargetVisibility(true);
			return;
		}

		this.targetVisibilityObserver = new IntersectionObserverConstructor(
			(entries) => {
				const entry = entries[entries.length - 1];
				this.setTargetVisibility(entry?.isIntersecting ?? true);
			},
			{ root: null },
		);
		this.targetVisibilityObserver.observe(observedTarget);
		this.setTargetVisibility(true);
	}

	private cannotSetPopup(
		popup: HTMLElement,
		target?: HTMLElement,
		overflowScrollParent?: HTMLElement | false,
	) {
		/**
		 * Check whether:
		 * 1. Popup's offset targets which means whether or not its possible to correctly position popup along with given target.
		 * 2. Popup is inside "overflow: scroll" container, but its offset parent isn't.
		 *
		 * Currently Popup isn't capable of position itself correctly in case 2,
		 * Add "position: relative" to "overflow: scroll" container or to some other FloatingPanel wrapper inside it.
		 */
		return (
			!target ||
			// eslint-disable-next-line @atlaskit/platform/no-direct-document-usage -- Existing Popup containment check; keep unchanged for safety.
			(document.body.contains(target) &&
				popup.offsetParent &&
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				!popup.offsetParent.contains(target!)) ||
			(overflowScrollParent && !overflowScrollParent.contains(popup.offsetParent))
		);
	}

	private get waitForInitialPosition() {
		return this.props.renderChildrenWhenPositioned && fg('platform-dst-new-menu');
	}

	/**
	 * Popup initialization.
	 * Checks whether it's possible to position popup along given target, and if it's not throws an error.
	 */
	private initPopup(popup: HTMLElement) {
		if (this.popupRef.current) {
			this.resizeObserver?.unobserve(this.popupRef.current);
		}

		this.popupRef.current = popup;

		const { target } = this.props;
		const overflowScrollParent = findOverflowScrollParent(popup);

		if (this.cannotSetPopup(popup, target, overflowScrollParent)) {
			return;
		}

		this.setState({
			popup,
			...(this.waitForInitialPosition && { position: undefined }),
		});
		/**
		 * Some plugins (like image) have async rendering of component in floating toolbar(which is popup).
		 * Now, floating toolbar position depends on it's size.
		 * Size of floating toolbar changes, when async component renders.
		 * There is currently, no way to re position floating toolbar or
		 *  better to not show floating toolbar till all the async component are ready to render.
		 * Also, it is not even Popup's responsibility to take care of it as popup's children are passed
		 *  as a prop.
		 * So, calling scheduledUpdatePosition to position popup on next request animation frame,
		 * which is currently working for most of the floating toolbar and other popups.
		 */
		this.scheduledUpdatePosition(this.props);

		if (this.props.focusTrap) {
			this.initFocusTrap();
		}

		if (this.popupRef.current) {
			this.resizeObserver?.observe(this.popupRef.current);
		}
	}

	private handleRef = (popup: HTMLDivElement) => {
		if (!popup) {
			return;
		}

		this.initPopup(popup);
	};

	private scheduledUpdatePosition = rafSchedule((_props: Props) => {
		this.updatePosition(this.props);
	});

	onResize = (): void => this.scheduledUpdatePosition(this.props);

	resizeObserver: ResizeObserver | undefined = window?.ResizeObserver
		? new ResizeObserver(() => {
				this.scheduledUpdatePosition(this.props);
			})
		: undefined;

	/**
	 * Raf scheduled so that it also occurs after the initial update position
	 */
	private initFocusTrap = rafSchedule(() => {
		const popup = this.popupRef.current;
		if (!popup) {
			return;
		}

		const defaultTrapConfig = {
			clickOutsideDeactivates: true,
			escapeDeactivates: true,
			initialFocus: popup,
			fallbackFocus: popup,
			returnFocusOnDeactivate: false,
		};

		const trapConfig =
			typeof this.props.focusTrap === 'boolean'
				? defaultTrapConfig
				: { ...defaultTrapConfig, ...this.props.focusTrap };

		this.focusTrap = createFocusTrap(popup, trapConfig);
		this.focusTrap.activate();
	});

	/**
	 * Cancels the initialisation of the focus trap if it has not yet occured
	 * Deactivates the focus trap if it exists
	 */
	private destroyFocusTrap() {
		this.initFocusTrap.cancel();
		this.focusTrap?.deactivate();
	}

	/**
	 * Handle pausing, unpausing, and initialising (if not yet initialised) of the focus trap
	 */
	handleChangedFocusTrapProp(prevProps: Props): void {
		if (prevProps.focusTrap !== this.props.focusTrap) {
			// If currently set to disable, then pause the trap if it exists
			if (!this.props.focusTrap) {
				return this.focusTrap?.pause();
			}

			// If set to enabled and trap already exists, unpause
			if (this.focusTrap) {
				this.focusTrap.unpause();
			}

			// Else initialise the focus trap
			return this.initFocusTrap();
		}
	}

	/**
	 * Idempotent scroll element setup — tears down any previous listener/observer
	 * then attaches to the current scroll parent.
	 */
	private initScrollElement(): void {
		const { stick, target, scrollableElement } = this.props;

		this.unbindScroll?.();
		this.unbindAncestorScroll?.();
		this.unbindAncestorScroll = undefined;
		if (this.clippingParents) {
			this.clippingParents.forEach((element) => this.resizeObserver?.unobserve(element));
			this.clippingParents = undefined;
		} else if (this.scrollElement) {
			this.resizeObserver?.unobserve(this.scrollElement);
		}

		this.scrollElement = scrollableElement;

		if (stick && !this.scrollElement && target) {
			this.scrollElement = findOverflowScrollParent(target);
		}

		if (this.scrollElement) {
			if (this.resizeObserver) {
				this.resizeObserver.observe(this.scrollElement);
			}
			this.unbindScroll = bind(this.scrollElement, {
				type: 'scroll',
				listener: this.onResize,
			});
		}

		if (this.props.clipToScrollParents && target?.ownerDocument.defaultView) {
			const view = target.ownerDocument.defaultView;
			// Collect clipping ancestors once per target, outside the scroll handler.
			const boundary = this.scrollElement || this.props.boundariesElement;
			this.clippingParents = boundary ? [boundary] : [];
			for (
				let parent = target.parentElement;
				parent && parent !== target.ownerDocument.body;
				parent = parent.parentElement
			) {
				if (parent === boundary) {
					continue;
				}
				const { overflowY } = view.getComputedStyle(parent);
				if (!overflowY || overflowY === 'visible') {
					continue;
				}
				// overflow-x: auto also computes to overflow-y: auto. Only clip to an
				// inner auto scroller when its content actually overflows vertically.
				if (
					overflowY === 'auto' &&
					boundary?.contains(parent) &&
					parent.scrollHeight <= parent.clientHeight
				) {
					continue;
				}
				this.clippingParents.push(parent);
			}
			for (const element of this.clippingParents) {
				if (element !== this.scrollElement) {
					this.resizeObserver?.observe(element);
				}
			}

			// Element scroll events don't bubble. Only follow ancestors that move the target.
			this.unbindAncestorScroll = bind(target.ownerDocument, {
				type: 'scroll',
				options: { capture: true },
				listener: ({ target: scroller }) => {
					if (
						scroller !== this.scrollElement &&
						scroller instanceof view.Node &&
						scroller.contains(target)
					) {
						this.onResize();
					}
				},
			});
		}
	}

	componentDidUpdate(prevProps: Props): void {
		this.handleChangedFocusTrapProp(prevProps);

		if (
			prevProps.scrollableElement !== this.props.scrollableElement ||
			prevProps.clipToScrollParents !== this.props.clipToScrollParents ||
			(this.props.clipToScrollParents &&
				(prevProps.target !== this.props.target ||
					prevProps.boundariesElement !== this.props.boundariesElement))
		) {
			this.initScrollElement();
		}
		// Reconfigure while enabled, or once after disabling to clean up the existing observer.
		// A different target must be observed again.
		if (
			(prevProps.hideWhenTargetOutOfView || this.props.hideWhenTargetOutOfView) &&
			(prevProps.hideWhenTargetOutOfView !== this.props.hideWhenTargetOutOfView ||
				prevProps.target !== this.props.target ||
				prevProps.visibilityTarget !== this.props.visibilityTarget)
		) {
			this.initTargetVisibilityObserver();
		}

		if (this.props !== prevProps) {
			this.scheduledUpdatePosition(prevProps);
		}
	}

	componentDidMount(): void {
		// Ignored via go/ees005
		// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
		window.addEventListener('resize', this.onResize);

		this.initScrollElement();
		if (this.props.hideWhenTargetOutOfView) {
			this.initTargetVisibilityObserver();
		}
	}

	componentWillUnmount(): void {
		// Ignored via go/ees005
		// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
		window.removeEventListener('resize', this.onResize);
		this.targetVisibilityObserver?.disconnect();
		this.unbindScroll?.();
		this.unbindAncestorScroll?.();
		if (this.scrollElement) {
			// Ignored via go/ees005
			// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
			this.scrollElement.removeEventListener('scroll', this.onResize);
		}

		this.resizeObserver?.disconnect();

		this.scheduledUpdatePosition.cancel();

		this.destroyFocusTrap();

		const { onUnmount } = this.props;
		if (onUnmount) {
			onUnmount();
		}
	}

	private get popupZIndex(): number {
		return this.props.zIndex || akEditorFloatingPanelZIndex;
	}

	private renderPopup() {
		const { position, targetVisible, anchorName } = this.state;
		const { shouldRenderPopup } = this.props;

		if (shouldRenderPopup && !shouldRenderPopup(position || {})) {
			return null;
		}

		/**
		 * https://a11y.atlassian.net/browse/A11Y-9995
		 * We set aria-label to undefined if it's null, no more 'Popup' fallback.
		 * It is meaningless for screen readers and causes confusion.
		 */
		const ariaLabel = this.props.ariaLabel ?? undefined;
		const getRole = () => {
			// Provide a valid role only when aria-label is present to satisfy a11y rules, as when aria-label is present, role is required
			// use role = dialog as default role, as dialog role itself is not a parent role that requires specific children to function as some other ARIA roles(menu) do
			// if set default role to menu, tons of integration tests will fail as many of our popup usages do not have children that satisfy menu role requirements
			if (ariaLabel) {
				return this.props.role || 'dialog';
			}
			return undefined;
		};
		return (
			<div
				ref={this.handleRef}
				css={!!anchorName && styles.anchored}
				style={{
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					position: this.props.clipToScrollParents && this.props.mountTo ? 'fixed' : 'absolute',
					zIndex: this.popupZIndex,
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					...position,
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Each mounted editor supplies its own scroll anchor.
					positionAnchor: anchorName,
					top: anchorName ? `calc(anchor(top) + ${position?.top}px)` : position?.top,
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					...this.props.style,
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Runtime visibility follows the target's scroll position.
					...(this.props.hideWhenTargetOutOfView &&
						isExperimentEnabled('platform_editor_popup_target_visibility') &&
						!targetVisible && {
							visibility: 'hidden',
						}),
				}}
				role={getRole()}
				aria-label={ariaLabel}
				data-testid="popup-wrapper"
				// Indicates component is an editor pop. Required for focus handling in Message.tsx
				data-editor-popup
			>
				{(!this.waitForInitialPosition || position) && this.props.children}
			</div>
		);
	}

	render(): React.JSX.Element | null {
		const { target, mountTo } = this.props;
		const { validPosition } = this.state;

		if (!target || !validPosition) {
			return null;
		}

		if (mountTo && this.props.clipToScrollParents) {
			return (
				<>
					<ScrollAnchor anchorRef={this.scrollAnchor} />
					{createPortal(
						<div
							css={styles.clipLayer}
							style={{
								zIndex: this.popupZIndex,
								clipPath: this.state.clipPath,
							}}
						>
							{this.renderPopup()}
						</div>,
						mountTo,
					)}
				</>
			);
		}

		if (mountTo) {
			return createPortal(this.renderPopup(), mountTo);
		}

		// Without mountTo property renders popup as is,
		// which means it will be cropped by "overflow: hidden" container.
		return this.renderPopup();
	}
}
