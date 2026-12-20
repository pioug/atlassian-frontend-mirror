import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import type { SyntheticEvent } from 'react';

import { start } from 'perf-marks';
// eslint-disable-next-line @atlaskit/design-system/no-third-party-focus-traps -- existing usage from before this rule was added
import FocusLock from 'react-focus-lock';
import { IntlProvider, injectIntl, type WrappedComponentProps } from 'react-intl';
import ScrollLock from 'react-scrolllock';

import type UIAnalyticsEvent from '@atlaskit/analytics-next/UIAnalyticsEvent';
import { useAnalyticsEvents } from '@atlaskit/analytics-next/useAnalyticsEvents';
import { isFileIdentifier } from '@atlaskit/media-client';
import type { Identifier } from '@atlaskit/media-client/identifier';
import type { MediaFeatureFlags } from '@atlaskit/media-common/types';
import { Shortcut } from '@atlaskit/media-ui/shortcut';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { UNSAFE_expValNoExposure } from '@atlaskit/platform-feature-experiments/unsafe-exp-val-no-exposure';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { createModalEvent } from './analytics/events/screen/modal';
import { createClosedEvent } from './analytics/events/ui/closed';
import { createSidebarEvent } from './analytics/events/ui/sidebar';
import { fireAnalytics } from './analytics/fireAnalytics';
import { mediaViewerPopupClass } from './classnames';
import {
	type MediaViewerExtensions,
	type MediaViewerNavigationDirection,
} from './components/types';
import { Content } from './content';
import { InsetSidebarHeader } from './inset-sidebar-header';
import { InsetViewerProvider } from './insetViewerContext';
import { List } from './list';
import { shouldUseInsetViewer } from './shouldUseInsetViewer';
import {
	BlanketCloseButton,
	InsetViewerLayout,
	MediaColumn,
	MediaFooterBar,
	MediaStage,
	SidebarColumn,
	SidebarWrapper,
} from './styleWrappers';
import { Blanket, InsetViewerShell } from './viewerFrame';
import type { ViewerOptionsProps } from './viewerOptions';

const getIdentifierId = (identifier: Identifier): string | undefined =>
	isFileIdentifier(identifier) ? identifier.id : undefined;

export type Props = {
	onClose?: () => void;
	selectedItem?: Identifier;
	featureFlags?: MediaFeatureFlags;
	items: Identifier[];
	extensions?: MediaViewerExtensions;
	contextId?: string;
	innerRef?: React.Ref<HTMLDivElement>;
	viewerOptions?: ViewerOptionsProps;
	fallbackMediaNameFetcher?: (id: string) => Promise<string>;
};

const MediaViewerComponent = ({
	featureFlags,
	items,
	extensions,
	contextId,
	innerRef,
	onClose,
	selectedItem,
	intl,
	viewerOptions,
	fallbackMediaNameFetcher,
}: Props & WrappedComponentProps) => {
	// Experiment gate for the Confluence comments-in-media-viewer work. Only the
	// fields introduced by that series are gated here — `extensions.sidebar` and
	// `extensions.headerActions` shipped earlier and must keep working with the
	// experiment off, so `extensions` itself is deliberately *not* nullified.
	const {
		onPreviewClose,
		onSidebarClose,
		onNavigation,
		onSelectedItemChange,
		defaultSidebarVisible,
		onSidebarVisibilityChange,
	}: MediaViewerExtensions = isExperimentEnabled('cc_comments_media_viewer_sidebar')
		? (extensions ?? {})
		: {};

	const [isSidebarVisible, setIsSidebarVisibleState] = useState(defaultSidebarVisible ?? false);
	// The inset presentation has its own feature gate, separate from the functionality above. The
	// value flows out through InsetViewerProvider, so with the gate off every downstream
	// useIsInsetViewer() is false and the full-bleed overlay renders unchanged.
	const isInsetViewer = shouldUseInsetViewer(extensions);
	const { createAnalyticsEvent } = useAnalyticsEvents();
	const createAnalyticsEventRef = useRef(createAnalyticsEvent);
	createAnalyticsEventRef.current = createAnalyticsEvent;
	const setIsSidebarVisible = useCallback(
		(isVisible: boolean) => {
			setIsSidebarVisibleState(isVisible);
			onSidebarVisibilityChange?.(isVisible);
			fireAnalytics(
				createSidebarEvent(isVisible ? 'opened' : 'closed', isInsetViewer),
				createAnalyticsEventRef.current,
			);
		},
		[onSidebarVisibilityChange, isInsetViewer],
	);
	const [selectedIdentifier, setSelectedIdentifier] = useState<Identifier>();

	// Delegation helpers: if the consumer provides an interceptor, call it and
	// let the consumer decide when (or whether) to invoke `proceed`. Otherwise
	// proceed immediately so behavior is unchanged for consumers that don't
	// supply the new callbacks.
	const requestPreviewClose = useCallback(
		(proceed: () => void) => {
			if (onPreviewClose) {
				onPreviewClose(proceed);
			} else {
				proceed();
			}
		},
		[onPreviewClose],
	);

	const requestSidebarClose = useCallback(
		(proceed: () => void) => {
			if (onSidebarClose) {
				onSidebarClose(proceed);
			} else {
				proceed();
			}
		},
		[onSidebarClose],
	);

	const requestNavigation = useCallback(
		(direction: MediaViewerNavigationDirection, proceed: () => void) => {
			if (onNavigation) {
				onNavigation(direction, proceed);
			} else {
				proceed();
			}
		},
		[onNavigation],
	);

	useLayoutEffect(() => {
		fireAnalytics(createModalEvent(isInsetViewer), createAnalyticsEventRef.current);
		start('MediaViewer.SessionDuration');
	}, [isInsetViewer]);

	const defaultSelectedItem: Identifier | undefined = selectedItem || items[0];
	const currentIdentifier = selectedIdentifier || defaultSelectedItem;
	// The open state is kept across items, but an item without a sidebar shows none.
	const isSidebarShown =
		isSidebarVisible &&
		(!!extensions?.sidebar ||
			// cc_comments_media_viewer_sidebar is exposed above correctly - avoid duplicates
			!UNSAFE_expValNoExposure('cc_comments_media_viewer_sidebar', 'isEnabled', false));

	// Toggling the sidebar: opening is unconditional; closing goes through the
	// optional onSidebarClose interceptor.
	const toggleSidebar = useCallback(() => {
		if (isSidebarVisible) {
			requestSidebarClose(() => setIsSidebarVisible(false));
		} else {
			setIsSidebarVisible(true);
		}
	}, [isSidebarVisible, requestSidebarClose, setIsSidebarVisible]);

	// In inset mode the sidebar toggle is in the media header while the sidebar is closed and in the
	// sidebar's own header while it's open, so a toggle click unmounts the focused button. Move focus
	// to the toggle that's now showing, only after a toggle click.
	const showSidebarButtonRef = useRef<HTMLButtonElement>(null);
	const hideSidebarButtonRef = useRef<HTMLButtonElement>(null);
	const shouldFocusSidebarToggle = useRef(false);
	useEffect(() => {
		if (shouldFocusSidebarToggle.current) {
			shouldFocusSidebarToggle.current = false;
			(isSidebarVisible ? hideSidebarButtonRef : showSidebarButtonRef).current?.focus();
		}
	}, [isSidebarVisible]);
	const onInsetSidebarButtonClick = useCallback(() => {
		shouldFocusSidebarToggle.current = true;
		toggleSidebar();
	}, [toggleSidebar]);

	// The full modal close — used by ESC, the close button, and click-outside.
	// Always passed through requestPreviewClose so the consumer can intercept.
	const handlePreviewClose = useCallback(
		(reason: 'escKey' | 'button' | 'blanket' | 'other') => {
			requestPreviewClose(() => {
				if (reason !== 'other') {
					fireAnalytics(createClosedEvent(reason, isInsetViewer), createAnalyticsEventRef.current);
				}
				onClose && onClose();
			});
		},
		[onClose, requestPreviewClose, isInsetViewer],
	);

	// Compute the navigation direction by comparing the new identifier's index
	// in `items` with the current selected identifier's index. Falls back to
	// 'next' if we can't determine direction (e.g. random jump from a list).
	const computeNavigationDirection = useCallback(
		(nextIdentifier: Identifier): MediaViewerNavigationDirection => {
			const currentId = currentIdentifier && getIdentifierId(currentIdentifier);
			const nextId = getIdentifierId(nextIdentifier);
			if (!currentId || !nextId) {
				return 'next';
			}
			const currentIndex = items.findIndex((it) => getIdentifierId(it) === currentId);
			const nextIndex = items.findIndex((it) => getIdentifierId(it) === nextId);
			if (currentIndex === -1 || nextIndex === -1) {
				return 'next';
			}
			return nextIndex < currentIndex ? 'prev' : 'next';
		},
		[items, currentIdentifier],
	);

	const renderSidebar = () => {
		if (currentIdentifier && isSidebarVisible && extensions?.sidebar) {
			return (
				<SidebarWrapper data-testid="media-viewer-sidebar-content">
					{extensions.sidebar.renderer(currentIdentifier, {
						// `close` is what the sidebar renderer calls to dismiss itself.
						// Route it through the same interceptor so confluence's
						// unsaved-comment guard runs here too.
						close: () => requestSidebarClose(() => setIsSidebarVisible(false)),
					})}
				</SidebarWrapper>
			);
		}
	};

	const ConditionalInsetViewerShell = isInsetViewer ? InsetViewerShell : React.Fragment;
	const ConditionalInsetViewerLayout = isInsetViewer ? InsetViewerLayout : React.Fragment;
	const ConditionalInsetMediaColumn = isInsetViewer ? MediaColumn : React.Fragment;
	const ConditionalInsetMediaStage = isInsetViewer ? MediaStage : React.Fragment;

	const content = (
		<div ref={innerRef}>
			<InsetViewerProvider isInsetViewer={isInsetViewer}>
				<Blanket
					data-testid="media-viewer-popup"
					// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
					className={mediaViewerPopupClass}
				>
					{isInsetViewer ? (
						<BlanketCloseButton onClick={() => handlePreviewClose('blanket')} />
					) : null}
					<Shortcut
						code={'Escape'}
						handler={() => {
							handlePreviewClose('escKey');
						}}
					/>
					<ConditionalInsetViewerShell>
						<ConditionalInsetViewerLayout>
							<ConditionalInsetMediaColumn>
								<ConditionalInsetMediaStage>
									<Content
										isSidebarVisible={isSidebarShown}
										onClose={(_e?: SyntheticEvent, analyticsEvent?: UIAnalyticsEvent) => {
											const reason: 'button' | 'other' =
												analyticsEvent?.payload?.actionSubject === 'button' ? 'button' : 'other';
											handlePreviewClose(reason);
										}}
									>
										<List
											/* @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess. */
											defaultSelectedItem={defaultSelectedItem}
											items={items}
											// Note: `onClose` here is what the prev/next list passes down for
											// "close-the-modal" actions. Route through interceptor too.
											onClose={() => handlePreviewClose('other')}
											extensions={extensions}
											// Notification-only: List has already updated its displayed item
											// by the time this fires. We use it to keep the parent's
											// `selectedIdentifier` in sync (consumers may key off it).
											onNavigationChange={(identifier: Identifier) => {
												setSelectedIdentifier(identifier);
												onSelectedItemChange?.(identifier);
											}}
											// Pre-commit gate: consumer can swallow or defer the
											// nav by not calling `commit`. The image only swaps
											// once `commit` runs.
											onNavigationRequest={(identifier: Identifier, commit: () => void) => {
												const direction = computeNavigationDirection(identifier);
												requestNavigation(direction, commit);
											}}
											onSidebarButtonClick={
												isInsetViewer ? onInsetSidebarButtonClick : toggleSidebar
											}
											isSidebarVisible={isSidebarShown}
											onHeaderClose={isInsetViewer ? () => handlePreviewClose('button') : undefined}
											sidebarToggleRef={isInsetViewer ? showSidebarButtonRef : undefined}
											contextId={contextId}
											featureFlags={featureFlags}
											viewerOptions={viewerOptions}
											fallbackMediaNameFetcher={fallbackMediaNameFetcher}
										/>
									</Content>
								</ConditionalInsetMediaStage>
								{isInsetViewer ? <MediaFooterBar /> : null}
							</ConditionalInsetMediaColumn>
							{isInsetViewer ? (
								<SidebarColumn isOpen={isSidebarShown}>
									{currentIdentifier && extensions?.sidebar ? (
										<InsetSidebarHeader
											identifier={currentIdentifier}
											title={extensions.sidebar.title}
											label={extensions.sidebar.label}
											onHideSidebar={onInsetSidebarButtonClick}
											onClose={() => handlePreviewClose('button')}
											hideSidebarButtonRef={hideSidebarButtonRef}
											fallbackMediaNameFetcher={fallbackMediaNameFetcher}
										/>
									) : null}
									{renderSidebar()}
								</SidebarColumn>
							) : (
								renderSidebar()
							)}
						</ConditionalInsetViewerLayout>
					</ConditionalInsetViewerShell>
				</Blanket>
			</InsetViewerProvider>
		</div>
	);

	return intl ? content : <IntlProvider locale="en">{content}</IntlProvider>;
};

const MediaViewerWithRef = React.forwardRef<HTMLDivElement, Props & WrappedComponentProps>(
	(props, ref) => {
		return <MediaViewerComponent {...props} innerRef={ref} />;
	},
);

const MediaViewerWithScrollLock = (props: Props & WrappedComponentProps) => {
	return (
		// Return focus to the element that opened the viewer (e.g. an attachment) when it closes.
		<FocusLock autoFocus returnFocus={fg('platform_media_a11y_viewer_return_focus')}>
			<ScrollLock />
			<MediaViewerWithRef {...props} />
		</FocusLock>
	);
};

export const MediaViewer: React.ComponentType<Props> = injectIntl(MediaViewerWithScrollLock, {
	enforceContext: false,
});
