import { useCallback, useContext } from 'react';

import { captureXpcArrival } from './xpcArrivalCapture';
import { XpcNavigationContext } from './xpcNavigationContext';

export const useXpcSpaArrivalCapture = (): ((url: string) => void) => {
	const context = useContext(XpcNavigationContext);

	return useCallback(
		(url: string) => {
			if (!context) {
				return;
			}

			captureXpcArrival({
				arrivalMethod: 'frontendSpaRoute',
				baseUrl: context.baseUrl,
				destinationProduct: context.source.product,
				destinationSubProduct: context.source.subProduct,
				isEnabled: context.isEnabled,
				parseCompatibleXpis: context.parseCompatibleXpis,
				reporter: context.reporter,
				taxonomyVersion: context.registry.taxonomyVersion,
				url,
			});
		},
		[context],
	);
};
