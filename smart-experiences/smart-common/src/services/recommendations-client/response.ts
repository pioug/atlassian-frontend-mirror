import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { PRD_CONFIG } from '../../config';
import { type UserSearchRequest, type UserSearchResponse } from '../../types';
import {
	AGENT_RECOMMENDATION_PRODUCT_KEYS,
	AGENT_RECOMMENDATION_PRODUCT_KEYS_INCLUDE_PEOPLE,
	buildAgentRecommendationFields,
} from './agent-request-fields';

const fetchUserRecommendationsResponse = (
	request: UserSearchRequest,
	signal?: AbortSignal,
): Promise<UserSearchResponse> => {
	const url = PRD_CONFIG.getRecommendationServiceUrl(request.baseUrl);
	return fetch(url, {
		signal,
		method: 'POST',
		credentials: 'include',
		headers: {
			'content-type': 'application/json',
		},
		body: JSON.stringify({
			context: request.context,
			includeUsers: request.includeUsers,
			includeGroups: request.includeGroups,
			includeTeams: request.includeTeams,
			...(request.includeAgents === true &&
			(fg('people-key-for-agent-search')
				? AGENT_RECOMMENDATION_PRODUCT_KEYS_INCLUDE_PEOPLE
				: AGENT_RECOMMENDATION_PRODUCT_KEYS
			).includes(request.context.productKey.toLowerCase()) &&
			isExperimentEnabled('platform_user_picker_agent_recommendations')
				? buildAgentRecommendationFields(request)
				: {}),
			maxNumberOfResults: request.maxNumberOfResults,
			performSearchQueryOnly: request.performSearchQueryOnly,
			searchQuery: {
				cpusQueryHighlights: {
					query: request.searchQuery?.cpusQueryHighlights?.query ?? '',
					field: request.searchQuery?.cpusQueryHighlights?.field ?? '',
				},
				customQuery: request.searchQuery?.customQuery ?? '',
				customerDirectoryId: request.searchQuery?.customerDirectoryId ?? '',
				filter: request.searchQuery?.filter ?? '',
				minimumAccessLevel: request.searchQuery?.minimumAccessLevel ?? 'APPLICATION',
				queryString: request.query,
				restrictTo: {
					userIds: request.searchQuery?.restrictTo?.userIds ?? [],
					groupIds: request.searchQuery?.restrictTo?.userIds ?? [],
				},
				searchUserbase: request.searchQuery?.searchUserbase ?? false,
				teamSearchFields: request.searchQuery?.teamSearchFields ?? [],
			},
		}),
	}).then((response) => {
		if (response.status === 200) {
			return response.json();
		}
		throw new Error(
			`error calling smart service, statusCode=${response.status}, statusText=${response.statusText}`,
		);
	});
};

export default fetchUserRecommendationsResponse;
