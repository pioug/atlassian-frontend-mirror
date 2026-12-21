import type { UserSearchRequest } from '../../types';

export const AGENT_RECOMMENDATION_PRODUCT_KEYS_INCLUDE_PEOPLE: readonly string[] = [
	'jira',
	'confluence',
	'people',
];

export const AGENT_RECOMMENDATION_PRODUCT_KEYS: readonly string[] = ['jira', 'confluence'];

type AgentRecommendationOptions = Pick<
	UserSearchRequest,
	'agentFilter' | 'maxNumberOfResults' | 'minimumAgents' | 'query'
>;

type AgentRecommendationFields = {
	includeAgents: true;
	agentFilter?: UserSearchRequest['agentFilter'];
	minimumAgents?: number;
};

export const buildAgentRecommendationFields = (
	request: AgentRecommendationOptions,
): AgentRecommendationFields => ({
	includeAgents: true,
	...(request.agentFilter && { agentFilter: request.agentFilter }),
	...(request.minimumAgents !== undefined &&
		(request.query ?? '').trim() === '' &&
		request.maxNumberOfResults !== undefined && {
			minimumAgents: Math.min(Math.max(0, request.minimumAgents), request.maxNumberOfResults),
		}),
});
