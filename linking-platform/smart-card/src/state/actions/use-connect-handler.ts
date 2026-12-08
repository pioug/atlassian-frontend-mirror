import { useCallback } from 'react';

import { useAnalyticsEvents } from '../../common/analytics/generated/use-analytics-events';
import type { FireEventFunction } from '../../common/analytics/types';
import type { CardInnerAppearance } from '../../view/Card/types';
import { isConnectAuthFlagEnabled } from '../connect-auth-prompt/eligibility';
import type { useSmartCardActions } from './index';

export type LaunchConnectAuth = (fireOriginEvent: FireEventFunction) => void;

export function authorizeFromConnect(
	authorize: ReturnType<typeof useSmartCardActions>['authorize'],
	appearance: CardInnerAppearance,
	fireOriginEvent: FireEventFunction,
): void {
	if (isConnectAuthFlagEnabled()) {
		authorize(appearance, { fireEvent: fireOriginEvent });
	} else {
		fireOriginEvent('track.applicationAccount.authStarted', {});
		authorize(appearance);
	}
}

/** Standalone views can supply their own zero-argument authorization callback. */
export const useConnectHandler = (
	onAuthorize?: () => void,
	launchConnectAuth?: LaunchConnectAuth,
): (() => void) => {
	const { fireEvent } = useAnalyticsEvents();
	return useCallback(() => {
		if (!onAuthorize) {
			return;
		}
		if (launchConnectAuth) {
			launchConnectAuth(fireEvent);
		} else {
			fireEvent('track.applicationAccount.authStarted', {});
			onAuthorize();
		}
	}, [fireEvent, launchConnectAuth, onAuthorize]);
};
