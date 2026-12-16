import React, { useCallback, useEffect, useMemo, useRef, type MouseEventHandler } from 'react';

import AnalyticsContext from '@atlaskit/analytics-next/AnalyticsContext';
import { useAnalyticsEvents as useAnalyticsEventsNext } from '@atlaskit/analytics-next/useAnalyticsEvents';
import type { JsonLd } from '@atlaskit/json-ld-types/jsonld';
import type { CardProviderRenderers } from '@atlaskit/link-provider/types';
import { useSmartLinkContext } from '@atlaskit/link-provider/use-smart-link-context';
import type { CardState } from '@atlaskit/linking-common/store';

import { useAnalyticsEvents } from '../../../common/analytics/generated/use-analytics-events';
import { type ActionName, CardDisplay, SmartLinkPosition, SmartLinkSize } from '../../../constants';
import { getClickUrl } from '../../../state/getClickUrl';
import { getDefinitionId } from '../../../state/getDefinitionId';
import { getExtensionKey } from '../../../state/getExtensionKey';
import { getServices } from '../../../state/getServices';
import useRovoConfig from '../../../state/hooks/use-rovo-config';
import { useSmartLinkCrossProductUrlWrapper } from '../../../state/hooks/use-smart-link-cross-product-url-wrapper';
import { useSmartCardState } from '../../../state/store';
import { fireLinkClickedEvent } from '../../../utils/analytics/fireLinkClickedEvent';
import { getAnchorAttributesFromEvent } from '../../../utils/get-anchor-attributes-from-event';
import { getIsAISummaryEnabled } from '../../../utils/get-is-ai-summary-enabled';
import { isSpecialEvent } from '../../../utils/is-special-event';
import { updateAnchorHref } from '../../../utils/update-anchor-href';
import type { InternalCardActionOptions } from '../../Card/types.ts';
import { type TitleBlockProps } from '../../FlexibleCard/components/blocks/title-block/types';
import { type FlexibleCardProps } from '../../FlexibleCard/types';
import { flexibleUiOptions } from '../styled';
import { type HoverPreviewOptions } from '../types';
import { getMetadata } from '../utils';
import ContentContainer from './ContentContainer';
import { CustomHoverCardContent } from './CustomHoverCardContent';
import HoverCardForbiddenView from './views/forbidden';
import HoverCardResolvedView from './views/resolved';
import HoverCardLoadingView from './views/resolving';
import HoverCardUnauthorisedView from './views/unauthorised';
import RovoUnauthorisedView from './views/unauthorised/RovoUnauthorisedView';

export const hoverCardClassName = 'smart-links-hover-preview';

type HoverCardContentProps = {
	actionOptions?: InternalCardActionOptions;
	cardState: CardState;
	customContentRef?: React.RefObject<HTMLDivElement>;
	hoverPreviewOptions?: HoverPreviewOptions;
	id?: string;
	onActionClick: (actionId: string | ActionName) => void;
	onCustomInteraction?: (interacting: boolean) => void;
	/**
	 * Closes the hover card popup (e.g. secondary actions like "Maybe later").
	 */
	onDismiss?: () => void;
	onMouseEnter?: MouseEventHandler;
	onMouseLeave?: MouseEventHandler;
	onResolve: () => void;
	renderers?: CardProviderRenderers;
	shouldFocusCustomContent?: boolean;
	url: string;
};

const HoverCardContent = ({
	id = '',
	customContentRef,
	onCustomInteraction,
	shouldFocusCustomContent,
	cardState,
	onActionClick,
	onResolve,
	renderers,
	url,
	onMouseEnter,
	onMouseLeave,
	onDismiss,
	actionOptions,
	linkState,
	overrideView,
	isUnauthorised,
	showRovoUnauthorisedView,
}: Omit<HoverCardContentProps, 'hoverPreviewOptions'> & {
	isUnauthorised: boolean;
	linkState: CardState;
	overrideView: React.ReactNode;
	showRovoUnauthorisedView: boolean;
}): React.JSX.Element | null => {
	const { createAnalyticsEvent } = useAnalyticsEventsNext();
	const { fireEvent } = useAnalyticsEvents();
	const extensionKey = useMemo(() => getExtensionKey(cardState.details), [cardState.details]);
	const linkStatus = linkState.status ?? 'pending';
	const definitionId = useMemo(() => getDefinitionId(cardState.details), [cardState.details]);

	const { isAdminHubAIEnabled, product } = useSmartLinkContext();
	const isAISummaryEnabled = getIsAISummaryEnabled(isAdminHubAIEnabled, cardState.details);

	const customResource = useMemo(
		() => (cardState.details ? { response: cardState.details, url } : undefined),
		[cardState.details, url],
	);

	const appendCrossProductAnalyticsParams = useSmartLinkCrossProductUrlWrapper({
		details: linkState.details,
	});

	const statusRef = useRef(linkStatus);
	const fireEventRef = useRef(fireEvent);
	const definitionIdRef = useRef(definitionId);

	useEffect(() => {
		/**
		 * Must access object value via ref because its not stable
		 * and it can trigger useEffect to re-run below
		 */
		if (statusRef.current !== linkStatus) {
			statusRef.current = linkStatus;
		}
		if (fireEventRef.current !== fireEvent) {
			fireEventRef.current = fireEvent;
		}
		if (definitionIdRef.current !== definitionId) {
			definitionIdRef.current = definitionId;
		}
	}, [linkStatus, fireEvent, definitionId]);

	useEffect(() => {
		const previewDisplay = 'card';
		const previewInvokeMethod = 'mouse_hover';
		const cardOpenTime = Date.now();
		const fireEventCurrent = fireEventRef.current;

		fireEventCurrent('ui.hoverCard.viewed', {
			previewDisplay,
			previewInvokeMethod,
			definitionId: definitionIdRef.current ?? null,
		});

		return () => {
			const hoverTime = Date.now() - cardOpenTime;
			fireEventCurrent('ui.hoverCard.dismissed', {
				previewDisplay,
				previewInvokeMethod,
				hoverTime,
				definitionId: definitionIdRef.current ?? null,
			});
		};
	}, []);

	const getDestinationUrl = useCallback(() => {
		// FIXME: destinationUrl should be rendered in the DOM anchor href instead of derived at click time
		const preferredUrl = getClickUrl(url, linkState.details) ?? url;
		return appendCrossProductAnalyticsParams(preferredUrl) ?? preferredUrl;
	}, [appendCrossProductAnalyticsParams, linkState.details, url]);

	// Middle-click handler to trigger fire3PClickEvent on middle-clicks.
	// Scope is limited to 3P click analytics to keep the experiment focused.
	const onAuxClick = useCallback(
		(event: React.MouseEvent) => {
			const destinationUrl = getDestinationUrl();
			updateAnchorHref(event, destinationUrl);
		},
		[getDestinationUrl],
	);

	// Right-click handler to trigger fire3PClickEvent on right-clicks.
	// Scope is limited to 3P click analytics to keep the experiment focused.
	const onContextMenu = useCallback(
		(event: React.MouseEvent) => {
			const destinationUrl = getDestinationUrl();
			updateAnchorHref(event, destinationUrl);
		},
		[getDestinationUrl],
	);

	const onClick = useCallback(
		(event: React.MouseEvent) => {
			// Prevent the anchor's native navigation so we can open the destination URL
			// with cross-product analytics query parameters appended.
			// The cross-product params are client-only and cannot be rendered
			// server-side. Falls back to the original `url` prop if the event target is
			// not an anchor element.
			event.preventDefault();

			const { target } = getAnchorAttributesFromEvent(event);
			const destinationUrl = getDestinationUrl();
			updateAnchorHref(event, destinationUrl);

			window.open(destinationUrl, target);

			const isModifierKeyPressed = isSpecialEvent(event);
			fireEvent('ui.smartLink.clicked.titleGoToLink', {
				id,
				display: CardDisplay.HoverCardPreview,
				isModifierKeyPressed,
				definitionId: definitionId ?? null,
			});
			fireLinkClickedEvent(createAnalyticsEvent)(event);
		},
		[createAnalyticsEvent, getDestinationUrl, id, fireEvent, definitionId],
	);

	const data = cardState.details?.data as JsonLd.Data.BaseData;
	const { subtitle } = getMetadata(extensionKey, data);

	const titleMaxLines = subtitle && subtitle.length > 0 ? 1 : 2;

	const titleBlockProps: TitleBlockProps = {
		maxLines: titleMaxLines,
		size: SmartLinkSize.Large,
		position: SmartLinkPosition.Center,
		subtitle: subtitle,
		anchorTarget: product === 'ATLAS' ? '_self' : undefined,
	};

	const uiOptions = flexibleUiOptions;
	uiOptions.enableSnippetRenderer = true;

	const flexibleCardProps: FlexibleCardProps = {
		appearance: CardDisplay.HoverCardPreview,
		cardState: cardState,
		onClick: onClick,
		onAuxClick,
		onContextMenu,
		onResolve: onResolve,
		origin: 'smartLinkPreviewHoverCard',
		renderers: renderers,
		actionOptions,
		ui: uiOptions,
		url: url,
		children: null,
	};

	const loadingView = (
		<HoverCardLoadingView flexibleCardProps={flexibleCardProps} titleBlockProps={titleBlockProps} />
	);
	const resolvedView = (
		<HoverCardResolvedView
			cardState={cardState}
			extensionKey={extensionKey}
			flexibleCardProps={flexibleCardProps}
			isAISummaryEnabled={isAISummaryEnabled}
			onActionClick={onActionClick}
			titleBlockProps={titleBlockProps}
		/>
	);
	const resolvedContent = customResource ? (
		<CustomHoverCardContent
			id={id}
			loading={loadingView}
			contentRef={customContentRef}
			onDismiss={onDismiss ?? (() => undefined)}
			onInteraction={onCustomInteraction}
			onLayoutChange={onResolve}
			resource={customResource}
			shouldFocus={shouldFocusCustomContent}
		>
			{resolvedView}
		</CustomHoverCardContent>
	) : (
		resolvedView
	);

	const onClickStopPropagation = useCallback((e: any) => e.stopPropagation(), []);

	const cardView = ((): React.ReactNode | null => {
		if (overrideView) {
			return overrideView;
		}

		if (cardState.status === 'errored') {
			return null;
		}

		if (cardState.status === 'resolving' || cardState.metadataStatus === 'pending') {
			return loadingView;
		}

		if (isUnauthorised) {
			if (showRovoUnauthorisedView) {
				return (
					<RovoUnauthorisedView
						extensionKey={extensionKey}
						id={id}
						flexibleCardProps={flexibleCardProps}
						onDismiss={onDismiss}
						url={url}
					/>
				);
			}
			return (
				<HoverCardUnauthorisedView
					extensionKey={extensionKey}
					id={id}
					flexibleCardProps={flexibleCardProps}
					url={url}
				/>
			);
		}

		if (cardState.status === 'forbidden' || cardState.status === 'not_found') {
			return <HoverCardForbiddenView flexibleCardProps={flexibleCardProps} />;
		}

		if (cardState.status === 'resolved') {
			return resolvedContent;
		}
		return null;
	})();

	return cardView ? (
		<ContentContainer
			onMouseEnter={onMouseEnter}
			onMouseLeave={onMouseLeave}
			onClick={onClickStopPropagation}
			widthAppearance={showRovoUnauthorisedView ? 'slim' : undefined}
			isAIEnabled={isAISummaryEnabled}
			url={url}
		>
			{cardView}
		</ContentContainer>
	) : null;
};

const HoverCardContentWithViewVariant = ({
	hoverPreviewOptions,
	...props
}: HoverCardContentProps): React.JSX.Element => {
	const linkState = useSmartCardState(props.url);
	const { rovoOptions } = useRovoConfig();
	const overrideView = hoverPreviewOptions?.render?.();
	const isUnauthorised =
		props.cardState.status === 'unauthorized' && Boolean(getServices(linkState.details)?.length);
	const showRovoUnauthorisedView =
		!overrideView && isUnauthorised && Boolean(rovoOptions?.isRovoEnabled);
	const data = useMemo(
		() => ({
			attributes: { viewVariant: showRovoUnauthorisedView ? 'rovo-unauthorised-view' : 'default' },
		}),
		[showRovoUnauthorisedView],
	);

	return (
		<AnalyticsContext data={data}>
			<HoverCardContent
				{...props}
				linkState={linkState}
				overrideView={overrideView}
				isUnauthorised={isUnauthorised}
				showRovoUnauthorisedView={showRovoUnauthorisedView}
			/>
		</AnalyticsContext>
	);
};

export default HoverCardContentWithViewVariant;
