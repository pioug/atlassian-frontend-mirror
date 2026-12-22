import { type MutableRefObject, useCallback, useEffect, useRef } from 'react';

import type { CreateUIAnalyticsEvent } from '@atlaskit/analytics-next/types';
import { useAnalyticsEvents } from '@atlaskit/analytics-next/useAnalyticsEvents';

import {
	createAndFireSafe,
	createPickerButtonClickedEvent,
	createPickerCancelledEvent,
	createPickerMoreClickedEvent,
	createReactionsRenderedEvent,
	isSampled,
} from '../analytics';
import { SAMPLING_RATE_REACTIONS_RENDERED_EXP } from '../shared/constants';
import { ReactionStatus, type ReactionSummary } from '../types';

/**
 * Picker and render analytics for the Reactions component
 */
export const useReactionsAnalytics = ({
	reactions,
	status,
}: {
	reactions: ReactionSummary[];
	status: ReactionStatus;
}): {
	createAnalyticsEvent: CreateUIAnalyticsEvent;
	handleOnCancel: () => void;
	handleOnMore: () => void;
	handlePickerOpen: () => void;
	openTime: MutableRefObject<number | undefined>;
} => {
	const { createAnalyticsEvent } = useAnalyticsEvents();

	let openTime = useRef<number>();
	let renderTime = useRef<number>();

	useEffect(() => {
		if (status !== ReactionStatus.ready) {
			renderTime.current = Date.now();
		} else {
			const isSSR = process.env.REACT_SSR;
			if (isSampled(SAMPLING_RATE_REACTIONS_RENDERED_EXP) && !isSSR) {
				createAndFireSafe(
					createAnalyticsEvent,
					createReactionsRenderedEvent,
					renderTime.current ?? Date.now(), //renderTime.current can be null during unit test cases
				);
			}
			renderTime.current = undefined;
		}
	}, [createAnalyticsEvent, status]);

	const handlePickerOpen = useCallback(() => {
		openTime.current = Date.now();
		createAndFireSafe(createAnalyticsEvent, createPickerButtonClickedEvent, reactions.length);
	}, [createAnalyticsEvent, reactions]);

	const handleOnCancel = useCallback(() => {
		createAndFireSafe(createAnalyticsEvent, createPickerCancelledEvent, openTime.current);
		openTime.current = undefined;
	}, [createAnalyticsEvent]);

	const handleOnMore = useCallback(() => {
		createAndFireSafe(createAnalyticsEvent, createPickerMoreClickedEvent, openTime.current);
	}, [createAnalyticsEvent]);

	return { createAnalyticsEvent, handleOnCancel, handleOnMore, handlePickerOpen, openTime };
};
