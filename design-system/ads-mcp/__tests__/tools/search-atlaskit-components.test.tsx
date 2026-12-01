import { searchAtlaskitComponentsInputSchema } from '../../src/tools/search-atlaskit-components/search-atlaskit-components-input-schema';
import { searchAtlaskitComponentsTool } from '../../src/tools/search-atlaskit-components/search-atlaskit-components-tool';
import { fallbackComponentSearchResults, jsonResponse } from './_catalog-fixtures';

jest.mock(
	'../../src/generated/structured-content/atlaskit-components',
	() => ({ atlaskitComponents: jest.requireActual('./_catalog-fixtures').fictionalComponents }),
	{ virtual: true },
);

const [beacon, lantern, harbor] = fallbackComponentSearchResults;

describe('atlaskit_search_components with fictional records', () => {
	it.each([{ terms: [] }, { terms: [''] }])(
		'returns a complete empty response for empty queries: %j',
		async ({ terms }) => {
			expect(await searchAtlaskitComponentsTool({ terms })).toEqual(jsonResponse([]));
		},
	);

	it('rejects an absent required query at the public input boundary', () => {
		expect(searchAtlaskitComponentsInputSchema.safeParse({}).success).toBe(false);
	});

	it('normalizes scalar input through the public schema without changing the response', async () => {
		const scalar = await searchAtlaskitComponentsTool(
			searchAtlaskitComponentsInputSchema.parse({ terms: 'beaconkey', limit: 1 }),
		);
		const array = await searchAtlaskitComponentsTool(
			searchAtlaskitComponentsInputSchema.parse({ terms: ['beaconkey'], limit: 1 }),
		);
		expect(scalar).toEqual(jsonResponse([beacon]));
		expect(array).toEqual(scalar);
	});

	it('ranks an exact name first and preserves the complete public record', async () => {
		expect(await searchAtlaskitComponentsTool({ terms: ['Beacon'], limit: 1 })).toEqual(
			jsonResponse([beacon]),
		);
	});

	it('finds a package without an exact name match', async () => {
		expect(await searchAtlaskitComponentsTool({ terms: ['@fiction/sparrow'], limit: 1 })).toEqual(
			jsonResponse([beacon]),
		);
	});

	it('finds keyword matches independently of names and descriptions', async () => {
		expect(await searchAtlaskitComponentsTool({ terms: ['beaconkey'], limit: 1 })).toEqual(
			jsonResponse([beacon]),
		);
	});

	it('searches description content and defaults to two results', async () => {
		expect(await searchAtlaskitComponentsTool({ terms: ['quasar'] })).toEqual(
			jsonResponse([beacon, lantern]),
		);
	});

	it('defaults to two results when a keyword matches three records', async () => {
		expect(await searchAtlaskitComponentsTool({ terms: ['commonfixture'] })).toEqual(
			jsonResponse([beacon, lantern]),
		);
	});

	it('honors a smaller explicit limit for overlapping keyword matches', async () => {
		expect(await searchAtlaskitComponentsTool({ terms: ['commonfixture'], limit: 1 })).toEqual(
			jsonResponse([beacon]),
		);
	});

	it('merges distinct per-term matches instead of applying the single-term limit globally', async () => {
		expect(
			await searchAtlaskitComponentsTool({ terms: ['beaconkey', 'harborkey'], limit: 1 }),
		).toEqual(jsonResponse([beacon, harbor]));
	});

	it('deduplicates normalized input and records matched by different terms', async () => {
		expect(
			await searchAtlaskitComponentsTool({
				terms: ['beaconkey', ' BEACONKEY ', 'primarysignal', 'harborkey'],
				limit: 1,
			}),
		).toEqual(jsonResponse([beacon, harbor]));
	});

	it('honors a larger explicit limit and returns all three matching records', async () => {
		expect(await searchAtlaskitComponentsTool({ terms: ['commonfixture'], limit: 3 })).toEqual(
			jsonResponse([beacon, lantern, harbor]),
		);
	});

	it('includes a distinct combined-query result alongside the best match for each term', async () => {
		expect(
			await searchAtlaskitComponentsTool({ terms: ['northstar', 'southstar'], limit: 1 }),
		).toEqual(jsonResponse([beacon, harbor, lantern]));
	});

	it('returns the complete no-match routing response', async () => {
		expect(await searchAtlaskitComponentsTool({ terms: ['zzzzzzzzzzzz'] })).toEqual({
			content: [{ type: 'text', text: "Error: No Atlaskit components found for 'zzzzzzzzzzzz'." }],
		});
	});
});
