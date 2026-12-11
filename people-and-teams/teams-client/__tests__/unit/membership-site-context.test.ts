import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { AGGClient } from '../../src/services/agg-client';
import { MOCK_TEAM } from '../../src/services/agg-client/mocks';
import { DEFAULT_CONFIG } from '../../src/services/constants';
import { handleGraphQLRequest } from '../../src/services/graphql-client/utils/handleGraphQLRequest';
import type { ClientContextProps } from '../../src/services/types';

jest.mock('../../src/services/graphql-client/utils/handleGraphQLRequest', () => ({
	handleGraphQLRequest: jest.fn(),
}));

beforeEach(jest.clearAllMocks);

describe.each([true, false])('membership site context with gate enabled: %s', (gateEnabled) => {
	test.each<{ name: string; context?: ClientContextProps; cloudId: string }>([
		{ name: 'context was never set', cloudId: '' },
		{ name: 'cloud ID is omitted', context: { orgId: 'org-id' }, cloudId: '' },
		{ name: 'cloud ID is undefined', context: { cloudId: undefined }, cloudId: '' },
		{ name: 'cloud ID is null', context: { cloudId: null }, cloudId: '' },
		{ name: 'cloud ID is empty', context: { cloudId: '' }, cloudId: '' },
		{ name: 'cloud ID is set', context: { cloudId: 'cloud-id' }, cloudId: 'cloud-id' },
	])('sends the expected site ID when $name', async ({ context, cloudId }) => {
		if (gateEnabled) {
			passGate('ptc_team_memberships_no_site_context');
		} else {
			failGate('ptc_team_memberships_no_site_context');
		}
		const client = new AGGClient(DEFAULT_CONFIG.stargateRoot, { logException: jest.fn() });
		if (context) {
			client.setContext(context);
		}
		jest.mocked(handleGraphQLRequest).mockResolvedValue(MOCK_TEAM);

		const result = await client.queryTeamMemberships('team-id', ['REQUESTING_TO_JOIN'], {
			first: 25,
			after: 'cursor',
		});

		expect(handleGraphQLRequest).toHaveBeenCalledWith(
			`${DEFAULT_CONFIG.stargateRoot}/graphql`,
			{
				query: expect.any(String),
				variables: {
					teamId: 'team-id',
					membershipState: ['REQUESTING_TO_JOIN'],
					siteId: gateEnabled ? cloudId || 'None' : cloudId,
					first: 25,
					after: 'cursor',
				},
			},
			{
				operationName: 'TeamMembership',
				headers: cloudId ? { 'X-Query-Context': `ari:cloud:platform::site/${cloudId}` } : {},
			},
		);
		expect(result.pageInfo).toEqual(MOCK_TEAM.team.teamV2.members.pageInfo);
		expect(result.edges).toHaveLength(MOCK_TEAM.team.teamV2.members.edges.length);
		expect(client.getCloudId()).toBe(cloudId);
	});
});
