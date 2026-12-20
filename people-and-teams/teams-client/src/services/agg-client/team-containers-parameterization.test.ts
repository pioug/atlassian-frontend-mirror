import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { DEFAULT_CONFIG } from '../constants';
import { logException } from '../sentry/logException';
import { AGGClient } from './index';

describe('AGGClient.getTeamContainers cypher parameterization', () => {
	const emptyResponse = { graphStore: { cypherQueryV2: { edges: [] } } };

	const getVariables = async (teamId: string) => {
		const spy = jest
			.spyOn(AGGClient.prototype, 'makeGraphQLRequest')
			.mockResolvedValue(emptyResponse);
		const client = new AGGClient(DEFAULT_CONFIG.stargateRoot, { logException });
		await client.getTeamContainers(teamId);
		// @ts-expect-error - TS2532 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		const variables = (spy.mock.calls[0][0] as any).variables;
		spy.mockRestore();
		return variables;
	};

	it('sends identical cypher text for different teams when the gate is on', async () => {
		passGate('ptc-parameterize-cypher-queries');
		const a = await getVariables('11111111-1111-1111-1111-111111111111');
		const b = await getVariables('22222222-2222-2222-2222-222222222222');

		expect(a.cypherQuery).toBe(b.cypherQuery);
		expect(a.cypherQuery).toContain('$id');
		expect(a.cypherQuery).not.toContain('11111111');
		expect(a.params.id).toContain('11111111-1111-1111-1111-111111111111');
		expect(b.params.id).toContain('22222222-2222-2222-2222-222222222222');
	});

	it('keeps the ARI embedded in the cypher text when the gate is off', async () => {
		failGate('ptc-parameterize-cypher-queries');
		const a = await getVariables('11111111-1111-1111-1111-111111111111');

		expect(a.cypherQuery).toContain('11111111-1111-1111-1111-111111111111');
		expect(a.cypherQuery).not.toContain('$id');
	});
});
