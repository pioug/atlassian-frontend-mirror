import { type IntlShape } from 'react-intl';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import {
	AGENT_RECOMMENDATION_PRODUCT_KEYS,
	AGENT_RECOMMENDATION_PRODUCT_KEYS_INCLUDE_PEOPLE,
	buildAgentRecommendationFields,
} from '@atlaskit/smart-common/agent-request-fields';
import type { OptionData } from '@atlaskit/user-picker/types';

import { config } from '../config';
import { type ConfluenceAttributes, type RecommendationRequest } from '../types';
import { transformUsers } from './users-transformer';

export interface SUPError extends Error {
	message: string;
	statusCode: number;
}

const getUserRecommendations = (
	request: RecommendationRequest,
	intl: IntlShape,
): Promise<OptionData[]> => {
	const url = config.getRecommendationServiceUrl(request.baseUrl || '');
	return fetch(url, {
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
			includeNonLicensedUsers: request.includeNonLicensedUsers,
			maxNumberOfResults: request.maxNumberOfResults,
			performSearchQueryOnly: false,
			searchQuery: {
				...(request.verifiedTeams === true && { isVerifiedTeamFilter: true }),
				...(request.isTeamSyncedToGroupDirectoryFilter === true && {
					isTeamSyncedToGroupDirectoryFilter: true,
				}),
				cpusQueryHighlights: {
					query: '',
					field: '',
				},
				...((request.context?.productAttributes as ConfluenceAttributes)
					?.isEntitledConfluenceExternalCollaborator && {
					productAccessPermissionIds: ['write', 'external-collaborator-write'],
				}),
				customQuery: '',
				customerDirectoryId: '',
				filter: request.searchQueryFilter || '',
				minimumAccessLevel: 'APPLICATION',
				queryString: request.query,
				restrictTo: request.restrictTo || {
					userIds: [],
					groupIds: [],
				},
				searchUserbase: false,
				searchEmail: request.searchEmail,
			},
		}),
	})
		.then((response) => {
			if (response.status === 200) {
				return response.json();
			}
			return Promise.reject({
				message: `error calling smart service, statusCode=${response.status}, statusText=${response.statusText}`,
				statusCode: response.status,
			});
		})
		.then((response) => transformUsers(response, intl));
};

export default getUserRecommendations;
