import { useCallback } from 'react';

import type { JsonLd } from '@atlaskit/json-ld-types/jsonld';
import { isEntityPresent } from '@atlaskit/link-extractors/is-entity-present';
import { useSmartLinkContext } from '@atlaskit/link-provider/use-smart-link-context';
import type { CardState } from '@atlaskit/linking-common/store';
import type { CardAppearance } from '@atlaskit/linking-common/types';
import { getStatus } from '@atlaskit/linking-common/utils/get-status';

import { SmartLinkStatus } from '../../../constants';
import { addMetadataToExperience } from '../../analytics/addMetadataToExperience';
import useResponse from '../use-response';

export interface ResolveUrlParams {
	appearance?: CardAppearance;
	id?: string;
	isMetadataRequest?: boolean;
	isReloading?: boolean;
	/** Reports only a successful response from this fetch, never cached error fallback data. */
	onResolved?: (response: JsonLd.Response) => void;
	url: string;
}

const useResolve = (): ((params: ResolveUrlParams) => Promise<void>) => {
	// Request JSON-LD data for the card from ORS, if it has extended
	// its cache lifespan OR there is no data for it currently. Once the data
	// has come back asynchronously, call the useResponse callback to
	// dispatch the resolved action for the card.
	const { store, connections } = useSmartLinkContext();
	const { getState } = store;
	const { handleResolvedLinkResponse, handleResolvedLinkError } = useResponse();

	return useCallback(
		async (params: ResolveUrlParams) => {
			const {
				url,
				isReloading = false,
				isMetadataRequest = false,
				id = '',
				appearance,
				onResolved,
			} = params;
			const isOptimizedBlockRequest = appearance === 'block';

			const { details, metadataStatus: currentMetadataStatus } =
				getState()[url] ||
				({
					status: SmartLinkStatus.Pending,
					details: undefined,
				} as CardState);

			const hasData = !!((details && details.data) || isEntityPresent(details));
			const needsOptimizedBlockData =
				isOptimizedBlockRequest && currentMetadataStatus !== 'resolved';

			if (isReloading || !hasData || isMetadataRequest || needsOptimizedBlockData) {
				// ORS caches each appearance separately, so optimized block requests can reuse the
				// block cache. Preserve the existing replacement decision so a cached full response
				// still replaces any reduced inline data already in the store.
				const shouldReplaceExistingData = isReloading || needsOptimizedBlockData;
				const shouldForceFetch = isReloading;
				const metadataStatus =
					appearance === 'inline' && !isMetadataRequest ? 'pending' : undefined;

				return connections.client
					.fetchData(url, shouldForceFetch, appearance)
					.then((response) => {
						handleResolvedLinkResponse(
							url,
							response,
							shouldReplaceExistingData,
							isMetadataRequest,
							metadataStatus,
						);
						if (response && getStatus(response) === 'resolved') {
							onResolved?.(response);
						}
					})
					.catch((error) => handleResolvedLinkError(url, error, undefined, isMetadataRequest));
			} else {
				addMetadataToExperience('smart-link-rendered', id, { cached: true });
			}
		},
		[connections.client, getState, handleResolvedLinkError, handleResolvedLinkResponse],
	);
};

export default useResolve;

export type ResolveFunction = ReturnType<typeof useResolve>;
