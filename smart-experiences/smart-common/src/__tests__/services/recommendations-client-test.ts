import fetchMock from 'fetch-mock/cjs/client';

import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import fetchUserRecommendations from '../../services/recommendations-client';
import fetchUserRecommendationsResponse from '../../services/recommendations-client/response';
import { TeamSearchField, type UserSearchQuery, type UserSearchRequest } from '../../types';

const URS_URL = '/gateway/api/v1/recommendations';

const exampleContext = {
	childObjectId: 'childObjectId',
	containerId: 'containerId',
	contextType: 'fieldId',
	objectId: 'objectId',
	principalId: 'principalId',
	productAttributes: {
		emailDomain: 'Context',
		isPublicRepo: false,
		workspaceIds: ['02b941e3-cfaa-40f9-9a58-cec53e20bdc3'],
		pullRequestId: 18056,
	},
	productKey: 'bitbucket',
	sessionId: 'session-id',
	siteId: 'site-id',
};

const exampleCpusSearchQuery: UserSearchQuery = {
	cpusQueryHighlights: {
		query: 'query',
		field: 'field',
	},
	customQuery: 'name.mention:test_user email.mention:test_user nickname.mention:test_user',
	customerDirectoryId: '37e1dc69-9db4-4d1e-8083-a663329ba939',
	filter: '(NOT not_mentionable:true) AND (account_status:active)',
	minimumAccessLevel: 'APPLICATION',
	restrictTo: {
		userIds: ['user1', 'user2'],
		groupIds: ['group1', 'group2'],
	},
	searchUserbase: true,
	teamSearchFields: [TeamSearchField.NAME],
};

const exampleRequest: UserSearchRequest = {
	context: exampleContext,
	maxNumberOfResults: 50,
	query: 'query',
	searchQuery: exampleCpusSearchQuery,
	includeUsers: true,
	includeGroups: true,
	includeTeams: true,
};

const exampleResponse = {
	status: 200,
	body: JSON.stringify({
		recommendedUsers: [
			{
				entityType: 'USER',
				id: '5ee0adc79583380ab0afec31',
				name: 'John Smith',
				email: 'jsmith@atlassian.com',
				avatarUrl: 'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net',
				nickname: 'John Smith',
				matchPositions: {},
				accessLevel: 'CONTAINER',
				accountStatus: 'ACTIVE',
				notMentionable: false,
				locale: 'en-GB',
				title: 'Development Manager',
				userType: 'DEFAULT',
			},
			{
				entityType: 'USER',
				id: '5ee0adc79583380ab0afec32',
				name: 'John Doe',
				email: 'jsmith@atlassian.com',
				avatarUrl: 'https://avatar-management--avatars.us-west-2.prod.public.atl-paas.net',
				nickname: 'John Doe',
				matchPositions: {},
				accessLevel: 'CONTAINER',
				accountStatus: 'ACTIVE',
				notMentionable: false,
				locale: 'en-GB',
				title: 'Development Manager',
				userType: 'DEFAULT',
			},
		],
	}),
};

describe('default-value-hydration-client', () => {
	afterEach(() => {
		jest.clearAllMocks();
		fetchMock.restore();
	});

	it('exposes the detailed response while preserving the existing array API', async () => {
		const response = { recommendedUsers: [], errors: [{ message: 'teams unavailable' }] };
		fetchMock.post(URS_URL, { status: 200, body: response });
		expect(await fetchUserRecommendationsResponse(exampleRequest)).toEqual(response);
		expect(await fetchUserRecommendations(exampleRequest)).toEqual([]);
	});

	it('rejects a failed detailed request', async () => {
		fetchMock.post(URS_URL, 504);
		await expect(fetchUserRecommendationsResponse(exampleRequest)).rejects.toThrow(
			'error calling smart service, statusCode=504',
		);
	});

	it('should reject promise on network error', async () => {
		fetchMock.post(URS_URL, 504);

		try {
			await fetchUserRecommendations(exampleRequest);
		} catch (error) {
			expect((error as Error).message).toBe(
				'error calling smart service, statusCode=504, statusText=Gateway Timeout',
			);
		}
	});

	it('should translate given context to correct fetch request', async () => {
		let requestBody;

		fetchMock.post(
			{
				functionMatcher: (url: string, options: any) => {
					requestBody = JSON.parse(options.body);

					return url === '/gateway/api/v1/recommendations';
				},
			},
			exampleResponse,
			{
				repeat: 1,
				overwriteRoutes: false,
			},
		);

		const users = await fetchUserRecommendations(exampleRequest);

		expect(fetchMock.called()).toBe(true);
		expect(requestBody).toEqual({
			context: exampleContext,
			includeGroups: true,
			includeTeams: true,
			includeUsers: true,
			maxNumberOfResults: 50,
			searchQuery: {
				...exampleCpusSearchQuery,
				queryString: 'query',
				restrictTo: { groupIds: ['user1', 'user2'], userIds: ['user1', 'user2'] },
			},
		});
		expect(users).toEqual(JSON.parse(exampleResponse.body).recommendedUsers);
	});

	it.each([
		['enabled', 'jira', mockExpEnabled, 'on', true],
		['enabled', 'jira', mockExpEnabled, 'off', true],
		['disabled', 'jira', mockExpDisabled, 'on', false],
		['enabled', 'confluence', mockExpEnabled, 'on', true],
		['enabled', 'confluence', mockExpEnabled, 'off', true],
		['disabled', 'confluence', mockExpDisabled, 'on', false],
		['enabled', 'people', mockExpEnabled, 'on', true],
		['enabled', 'people', mockExpEnabled, 'off', false],
		['disabled', 'people', mockExpDisabled, 'on', false],
		['enabled', 'PeOpLe', mockExpEnabled, 'on', true],
		['enabled', 'PeOpLe', mockExpEnabled, 'off', false],
		['enabled', 'bitbucket', mockExpEnabled, 'on', false],
	] as const)(
		'serializes agent options when the experiment is %s for %s and include-people gate is %s',
		async (_, productKey, setExperiment, gate, enabled) => {
			setExperiment('platform_user_picker_agent_recommendations');
			if (gate === 'on') {
				passGate('people-key-for-agent-search');
			} else {
				failGate('people-key-for-agent-search');
			}
			let requestBody: Record<string, unknown> = {};
			fetchMock.post(
				{
					functionMatcher: (url: string, options: RequestInit) => {
						requestBody = JSON.parse(String(options.body));
						return url === URS_URL;
					},
				},
				exampleResponse,
			);

			await fetchUserRecommendationsResponse({
				...exampleRequest,
				context: { ...exampleContext, productKey },
				query: '',
				includeAgents: true,
				agentFilter: { checkRunnableBy: true },
				minimumAgents: 70,
			});

			expect(requestBody).toEqual(
				expect.objectContaining(
					enabled
						? {
								includeAgents: true,
								agentFilter: { checkRunnableBy: true },
								minimumAgents: 50,
							}
						: {},
				),
			);
			if (!enabled) {
				expect(requestBody).not.toHaveProperty('includeAgents');
				expect(requestBody).not.toHaveProperty('agentFilter');
				expect(requestBody).not.toHaveProperty('minimumAgents');
			}
		},
	);

	it('does not request agents for an unsupported product', async () => {
		mockExpEnabled('platform_user_picker_agent_recommendations');
		failGate('people-key-for-agent-search');
		let requestBody: Record<string, unknown> = {};
		fetchMock.post(
			{
				functionMatcher: (url: string, options: RequestInit) => {
					requestBody = JSON.parse(String(options.body));
					return url === URS_URL;
				},
			},
			exampleResponse,
		);

		await fetchUserRecommendationsResponse({ ...exampleRequest, includeAgents: true });

		expect(requestBody).not.toHaveProperty('includeAgents');
	});

	it('omits agent options without explicit opt-in', async () => {
		mockExpEnabled('platform_user_picker_agent_recommendations');
		let requestBody: Record<string, unknown> = {};
		fetchMock.post(
			{
				functionMatcher: (url: string, options: RequestInit) => {
					requestBody = JSON.parse(String(options.body));
					return url === URS_URL;
				},
			},
			exampleResponse,
		);

		await fetchUserRecommendationsResponse({
			...exampleRequest,
			context: { ...exampleContext, productKey: 'confluence' },
			agentFilter: { checkRunnableBy: true },
			minimumAgents: 3,
		});

		expect(requestBody).not.toHaveProperty('agentFilter');
		expect(requestBody).not.toHaveProperty('minimumAgents');
	});
});
