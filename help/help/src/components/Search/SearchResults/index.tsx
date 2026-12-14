import React, { useCallback, useRef, useState, useEffect } from 'react';

// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
import { Transition } from 'react-transition-group';

import type UIAnalyticsEvent from '@atlaskit/analytics-next/UIAnalyticsEvent';

import { type ArticleItem } from '../../../model/Article';
import { ARTICLE_TYPE } from '../../../model/Help';
import { REQUEST_STATE } from '../../../model/Requests';
import { type TransitionStatus, VIEW } from '../../constants';
import { useNavigationContext } from '../../contexts/navigationContext';
import { useSearchContext } from '../../contexts/searchContext';
import SearchExternalSite from './SearchExternalSite';
import SearchResultsList from './SearchResults';
import SearchResultsEmpty from './SearchResultsEmpty';
import SearchResultsError from './SearchResultsError';
import {
	FADEIN_OVERLAY_TRANSITION_DURATION_MS,
	SearchResultsContainer,
	SearchResultsContainerAi,
} from './styled';

interface SearchResultsProps {
	isAiEnabled?: boolean;
}

export const SearchResults: React.FC<SearchResultsProps> = ({ isAiEnabled = false }) => {
	const {
		searchState,
		searchResult,
		searchExternalUrl,
		isSearchResultVisible,
		onSearch,
		onSearchResultItemClick,
		onSearchExternalUrlClick,
		openExternalSearchUrlInNewTab,
	} = useSearchContext();
	const { openArticle, view } = useNavigationContext();

	const handleOnSearchResultItemClick = useCallback(
		(
			event: React.MouseEvent<HTMLElement, MouseEvent>,
			analyticsEvent: UIAnalyticsEvent,
			articleData: ArticleItem,
		): void => {
			if (!openExternalSearchUrlInNewTab || articleData.href == null) {
				openArticle({
					id: articleData.id,
					type: ARTICLE_TYPE.HELP_ARTICLE,
					contentAri: articleData.contentAri,
				});
			} else {
				window.open(articleData.href, '_blank');
			}

			onSearchResultItemClick(event, analyticsEvent, articleData);
		},
		[onSearchResultItemClick, openArticle, openExternalSearchUrlInNewTab],
	);

	const [suggestionsCount, setSuggestionsCount] = useState(0);
	const liveRegionRef = useRef<HTMLDivElement>(null);
	const searchResultsAiRef = useRef<HTMLDivElement>(null);
	const searchResultsRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (searchResult) {
			setSuggestionsCount(searchResult.length);
		} else {
			setSuggestionsCount(0);
		}
	}, [searchResult]);

	return isAiEnabled ? (
		<Transition
			in={view === VIEW.SEARCH && isSearchResultVisible}
			timeout={FADEIN_OVERLAY_TRANSITION_DURATION_MS}
			nodeRef={searchResultsAiRef}
		>
			{(state: TransitionStatus) => (
				<SearchResultsContainerAi ref={searchResultsAiRef} transitionState={state}>
					{/* Live Region for Announcements */}
					<div
						ref={liveRegionRef}
						aria-live="polite"
						aria-atomic="true"
						style={{
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							position: 'absolute', // hidden visually, but accessible
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							width: 1,
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							height: 1,
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							margin: -1,
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							border: 0,
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							padding: 0,
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							clip: 'rect(0 0 0 0)',
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							overflow: 'hidden',
						}}
					>
						{suggestionsCount > 0 &&
							`${suggestionsCount} suggestion${suggestionsCount !== 1 ? 's' : ''} available for typed text.`}
						{suggestionsCount === 0 && 'No suggestions available.'}
					</div>
					{searchState !== REQUEST_STATE.error &&
						searchResult !== null &&
						searchResult.length > 0 &&
						state !== 'exited' && (
							<>
								<SearchResultsList
									searchResult={searchResult}
									onSearchResultItemClick={handleOnSearchResultItemClick}
								/>
								<SearchExternalSite
									searchExternalUrl={searchExternalUrl}
									onSearchExternalUrlClick={onSearchExternalUrlClick}
								/>
							</>
						)}

					{searchState !== REQUEST_STATE.error &&
						searchResult !== null &&
						searchResult.length === 0 && (
							<SearchResultsEmpty
								searchExternalUrl={searchExternalUrl}
								onSearchExternalUrlClick={onSearchExternalUrlClick}
							/>
						)}

					{searchState === REQUEST_STATE.error && <SearchResultsError onSearch={onSearch} />}
				</SearchResultsContainerAi>
			)}
		</Transition>
	) : (
		<Transition
			in={view === VIEW.SEARCH && isSearchResultVisible}
			timeout={FADEIN_OVERLAY_TRANSITION_DURATION_MS}
			nodeRef={searchResultsRef}
		>
			{(state: TransitionStatus) => (
				<SearchResultsContainer ref={searchResultsRef} transitionState={state}>
					{/* Live Region for Announcements */}
					<div
						ref={liveRegionRef}
						aria-live="polite"
						aria-atomic="true"
						style={{
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							position: 'absolute', // hidden visually, but accessible
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							width: 1,
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							height: 1,
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							margin: -1,
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							border: 0,
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							padding: 0,
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							clip: 'rect(0 0 0 0)',
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							overflow: 'hidden',
						}}
					>
						{suggestionsCount > 0 &&
							`${suggestionsCount} suggestion${suggestionsCount !== 1 ? 's' : ''} available for typed text.`}
						{suggestionsCount === 0 && 'No suggestions available.'}
					</div>
					{searchState !== REQUEST_STATE.error &&
						searchResult !== null &&
						searchResult.length > 0 &&
						state !== 'exited' && (
							<>
								<SearchResultsList
									searchResult={searchResult}
									onSearchResultItemClick={handleOnSearchResultItemClick}
								/>
								<SearchExternalSite
									searchExternalUrl={searchExternalUrl}
									onSearchExternalUrlClick={onSearchExternalUrlClick}
								/>
							</>
						)}

					{searchState !== REQUEST_STATE.error &&
						searchResult !== null &&
						searchResult.length === 0 && (
							<SearchResultsEmpty
								searchExternalUrl={searchExternalUrl}
								onSearchExternalUrlClick={onSearchExternalUrlClick}
							/>
						)}

					{searchState === REQUEST_STATE.error && <SearchResultsError onSearch={onSearch} />}
				</SearchResultsContainer>
			)}
		</Transition>
	);
};

export default SearchResults;
