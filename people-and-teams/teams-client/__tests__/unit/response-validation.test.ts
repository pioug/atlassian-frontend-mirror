import { GraphQLError } from '../../src/common/utils/error/GraphQLError';
import { HttpError } from '../../src/common/utils/error/HttpError';
import { InvalidResponseError } from '../../src/common/utils/error/InvalidResponseError';
import { BaseGraphQlClient } from '../../src/services/graphql-client/main';
import { LegionClient } from '../../src/services/legion-client';
import { TeamsClient } from '../../src/services/main';
import { logException } from '../../src/services/sentry/logException';

jest.mock('../../src/services/sentry/logException');

afterEach(() => {
	jest.clearAllMocks();
	jest.restoreAllMocks();
});

function respondWith(body: unknown, status = 200) {
	jest.spyOn(global, 'fetch').mockResolvedValueOnce(
		new Response(JSON.stringify(body), {
			status,
			headers: { 'Content-Type': 'application/json' },
		}),
	);
}

function request(throwRequestErrors?: boolean) {
	const client = new BaseGraphQlClient('/graphql', { logException: jest.fn() });
	return client.makeGraphQLRequest({ query: '{ team { id } }' }, { throwRequestErrors });
}

describe('GraphQL request errors', () => {
	test('identifies invalid JSON when opted in', async () => {
		jest.spyOn(global, 'fetch').mockResolvedValueOnce(new Response('{'));

		await expect(request(true)).rejects.toThrow(InvalidResponseError);
		expect(logException).not.toHaveBeenCalled();
	});

	test('rejects HTTP 400 as an HttpError when opted in', async () => {
		respondWith({ errors: [{ message: 'Bad query' }] }, 400);

		const result = request(true);
		await expect(result).rejects.toBeInstanceOf(HttpError);
		await expect(result).rejects.toMatchObject({ status: 400, message: 'Bad query' });
		expect(logException).not.toHaveBeenCalled();
	});

	test('keeps HTTP 400 classification if the body is not JSON', async () => {
		jest.spyOn(global, 'fetch').mockResolvedValueOnce(new Response('not JSON', { status: 400 }));

		await expect(request(true)).rejects.toMatchObject({ status: 400, message: 'Bad Request' });
	});

	test('still reads data from HTTP 400 by default', async () => {
		respondWith({ data: { team: null } }, 400);

		await expect(request()).resolves.toEqual({ team: null });
	});

	test.each([
		{ body: null, field: 'GraphQL response' },
		{ body: 'unexpected', field: 'GraphQL response' },
		{ body: [], field: 'GraphQL response' },
		{ body: { errors: {} }, field: 'errors' },
		{ body: { errors: [null] }, field: 'errors[].message' },
	])('identifies the malformed field in $body when opted in', async ({ body, field }) => {
		respondWith(body);

		const result = request(true);
		await expect(result).rejects.toBeInstanceOf(InvalidResponseError);
		await expect(result).rejects.toBeInstanceOf(SyntaxError);
		await expect(result).rejects.toMatchObject({ field });
		expect(logException).not.toHaveBeenCalled();
	});

	test.each([{ errors: null }, { errors: [] }])(
		'accepts errors=$errors with valid data when opted in',
		async ({ errors }) => {
			respondWith({ data: { team: null }, errors });

			await expect(request(true)).resolves.toEqual({ team: null });
		},
	);

	test('rejects GraphQL errors even with partial data when opted in', async () => {
		respondWith({ data: { team: null }, errors: [{ message: 'Team unavailable' }] });

		await expect(request(true)).rejects.toThrow(GraphQLError);
	});

	test('propagates the original network failure without logging it when opted in', async () => {
		const failure = new TypeError('Failed to fetch');
		jest.spyOn(global, 'fetch').mockRejectedValueOnce(failure);

		const customLogger = jest.fn();
		const client = new BaseGraphQlClient('/graphql', { logException: customLogger });

		await expect(
			client.makeGraphQLRequest({ query: '{ team { id } }' }, { throwRequestErrors: true }),
		).rejects.toBe(failure);
		expect(logException).not.toHaveBeenCalled();
		expect(customLogger).not.toHaveBeenCalled();
	});

	test('retains the legacy resolved network error by default', async () => {
		const failure = new TypeError('Failed to fetch');
		jest.spyOn(global, 'fetch').mockRejectedValueOnce(failure);

		await expect(request()).resolves.toBe(failure);
	});
});

describe('TeamsClient.queryTeamMemberships', () => {
	function queryMemberships(members: unknown) {
		respondWith({ data: { team: { teamV2: { members } } } });
		const client = new TeamsClient();
		return client.queryTeamMemberships('team-id', undefined, undefined, { validateResponse: true });
	}

	function pageWithMember(member: { id: string; accountStatus?: unknown }) {
		return { edges: [{ node: { member } }], pageInfo: { hasNextPage: false } };
	}

	test.each([undefined, null, 42])(
		'rejects account status %p when opted in',
		async (accountStatus) => {
			const member = { id: 'ari:cloud:identity::user/123', accountStatus };

			await expect(queryMemberships(pageWithMember(member))).rejects.toMatchObject({
				name: 'InvalidResponseError',
				field: 'members.edges[].node.member.accountStatus',
			});
		},
	);

	test.each(['active', 'inactive', 'closed', 'future-status'])(
		'preserves %s account status when opted in',
		async (accountStatus) => {
			const member = { id: 'ari:cloud:identity::user/123', accountStatus };

			await expect(queryMemberships(pageWithMember(member))).resolves.toMatchObject({
				edges: [{ user: { id: '123', status: accountStatus } }],
			});
		},
	);

	test('rejects a non-user ARI when opted in', async () => {
		const member = { id: 'ari:cloud:identity::team/123', accountStatus: 'active' };

		await expect(queryMemberships(pageWithMember(member))).rejects.toMatchObject({
			name: 'InvalidResponseError',
			field: 'members.edges[].node.member.id',
		});
	});

	test('rejects a missing hasNextPage when opted in', async () => {
		await expect(queryMemberships({ edges: [], pageInfo: {} })).rejects.toMatchObject({
			name: 'InvalidResponseError',
			field: 'members.pageInfo.hasNextPage',
		});
	});

	test('propagates request failures without Sentry reporting through the public client', async () => {
		const failure = new TypeError('Failed to fetch');
		jest.spyOn(global, 'fetch').mockRejectedValueOnce(failure);

		await expect(
			new TeamsClient().queryTeamMemberships('team-id', undefined, undefined, {
				validateResponse: true,
			}),
		).rejects.toBe(failure);
		expect(logException).not.toHaveBeenCalled();
	});

	test('returns a valid empty page when opted in', async () => {
		const members = { edges: [], pageInfo: { hasNextPage: false } };

		await expect(queryMemberships(members)).resolves.toEqual(members);
	});

	test('still returns incomplete page info by default', async () => {
		const members = { edges: [], pageInfo: {} };
		respondWith({ data: { team: { teamV2: { members } } } });

		await expect(new TeamsClient().queryTeamMemberships('team-id')).resolves.toEqual(members);
	});
});

describe('LegionClient.getAllTeams', () => {
	test.each([
		{ entities: null, field: 'entities' },
		{ entities: [null], field: 'entities[].id' },
		{ entities: [{ id: 123, displayName: 'Team' }], field: 'entities[].id' },
		{ entities: [{ id: 'team-id' }], field: 'entities[].displayName' },
	])(
		'identifies invalid entities $entities without logging when opted in',
		async ({ entities, field }) => {
			respondWith({ entities });

			const client = new LegionClient('/gateway/api');
			const result = await client.getAllTeams({ orgId: 'org', validateResponse: true });
			expect(result).toEqual({ cursor: '', teams: [], error: expect.any(InvalidResponseError) });
			expect(result.error).toMatchObject({ field });
			expect(logException).not.toHaveBeenCalled();
		},
	);

	test('identifies invalid JSON without logging when opted in', async () => {
		jest
			.spyOn(global, 'fetch')
			.mockResolvedValueOnce(
				new Response('{', { headers: { 'Content-Type': 'application/json' } }),
			);
		const client = new LegionClient('/gateway/api');

		const result = await client.getAllTeams({ orgId: 'org', validateResponse: true });

		expect(result.error).toBeInstanceOf(InvalidResponseError);
		expect(logException).not.toHaveBeenCalled();
	});

	test('retains existing request error reporting by default', async () => {
		const failure = new TypeError('Failed to fetch');
		jest.spyOn(global, 'fetch').mockRejectedValueOnce(failure);

		const client = new LegionClient('/gateway/api');
		await expect(client.getAllTeams({ orgId: 'org' })).resolves.toMatchObject({ error: failure });
		expect(logException).toHaveBeenCalledWith(failure, 'getAllTeams', undefined);
	});

	test('distinguishes an empty result from an invalid response when opted in', async () => {
		respondWith({ entities: [], cursor: '' });

		const client = new LegionClient('/gateway/api');
		await expect(client.getAllTeams({ orgId: 'org', validateResponse: true })).resolves.toEqual({
			cursor: '',
			teams: [],
		});
	});

	test('still maps a team without a display name by default', async () => {
		respondWith({ entities: [{ id: 'team-id' }] });

		const client = new LegionClient('/gateway/api');
		await expect(client.getAllTeams({ orgId: 'org' })).resolves.toMatchObject({
			teams: [{ id: 'team-id' }],
		});
	});
});
