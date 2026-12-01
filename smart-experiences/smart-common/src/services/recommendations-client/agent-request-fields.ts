import type { UserSearchRequest } from '../../types';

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
