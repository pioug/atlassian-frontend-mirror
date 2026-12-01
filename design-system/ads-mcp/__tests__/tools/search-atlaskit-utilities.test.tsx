import { searchAtlaskitUtilitiesInputSchema } from '../../src/tools/search-atlaskit-utilities/search-atlaskit-utilities-input-schema';
import { searchAtlaskitUtilitiesTool } from '../../src/tools/search-atlaskit-utilities/search-atlaskit-utilities-tool';
import { jsonResponse, utilitySearchResults } from './_catalog-fixtures';

jest.mock(
	'../../src/generated/structured-content/atlaskit-utilities',
	() => ({ atlaskitUtilities: jest.requireActual('./_catalog-fixtures').fictionalUtilities }),
	{ virtual: true },
);

const [beacon, lantern, harbor] = utilitySearchResults;

describe('atlaskit_search_utilities with fictional records', () => {
	it.each([{ terms: [] }, { terms: [''] }])(
		'returns a complete empty response for empty queries: %j',
		async ({ terms }) => {
			expect(await searchAtlaskitUtilitiesTool({ terms })).toEqual(jsonResponse([]));
		},
	);

	it('rejects an absent required query at the public input boundary', () => {
		expect(searchAtlaskitUtilitiesInputSchema.safeParse({}).success).toBe(false);
	});

	it('normalizes scalar input through the public schema without changing the response', async () => {
		const scalar = await searchAtlaskitUtilitiesTool(
			searchAtlaskitUtilitiesInputSchema.parse({ terms: 'beaconkey', limit: 1 }),
		);
		const array = await searchAtlaskitUtilitiesTool(
			searchAtlaskitUtilitiesInputSchema.parse({ terms: ['beaconkey'], limit: 1 }),
		);
		expect(scalar).toEqual(jsonResponse([beacon]));
		expect(array).toEqual(scalar);
	});

	it('ranks an exact name first and preserves the complete public record', async () => {
		expect(await searchAtlaskitUtilitiesTool({ terms: ['beaconSignal'], limit: 1 })).toEqual(
			jsonResponse([beacon]),
		);
	});

	it('finds a package without an exact name match', async () => {
		expect(await searchAtlaskitUtilitiesTool({ terms: ['@fiction/sparrow'], limit: 1 })).toEqual(
			jsonResponse([beacon]),
		);
	});

	it('finds keyword matches independently of names and descriptions', async () => {
		expect(await searchAtlaskitUtilitiesTool({ terms: ['beaconkey'], limit: 1 })).toEqual(
			jsonResponse([beacon]),
		);
	});

	it('searches description content and defaults to two results', async () => {
		expect(await searchAtlaskitUtilitiesTool({ terms: ['quasar'] })).toEqual(
			jsonResponse([beacon, lantern]),
		);
	});

	it('defaults to two results when a keyword matches three records', async () => {
		expect(await searchAtlaskitUtilitiesTool({ terms: ['commonfixture'] })).toEqual(
			jsonResponse([beacon, lantern]),
		);
	});

	it('honors a smaller explicit limit for overlapping keyword matches', async () => {
		expect(await searchAtlaskitUtilitiesTool({ terms: ['commonfixture'], limit: 1 })).toEqual(
			jsonResponse([beacon]),
		);
	});

	it('merges distinct per-term matches instead of applying the single-term limit globally', async () => {
		expect(
			await searchAtlaskitUtilitiesTool({ terms: ['beaconkey', 'harborkey'], limit: 1 }),
		).toEqual(jsonResponse([beacon, harbor]));
	});

	it('deduplicates normalized input and records matched by different terms', async () => {
		expect(
			await searchAtlaskitUtilitiesTool({
				terms: ['beaconkey', ' BEACONKEY ', 'primarysignal', 'harborkey'],
				limit: 1,
			}),
		).toEqual(jsonResponse([beacon, harbor]));
	});

	it('honors a larger explicit limit and returns all three matching records', async () => {
		expect(await searchAtlaskitUtilitiesTool({ terms: ['commonfixture'], limit: 3 })).toEqual(
			jsonResponse([beacon, lantern, harbor]),
		);
	});

	it('includes a distinct combined-query result alongside the best match for each term', async () => {
		expect(
			await searchAtlaskitUtilitiesTool({ terms: ['northstar', 'southstar'], limit: 1 }),
		).toEqual(jsonResponse([beacon, harbor, lantern]));
	});

	it('returns the complete no-match routing response', async () => {
		expect(await searchAtlaskitUtilitiesTool({ terms: ['zzzzzzzzzzzz'] })).toEqual({
			content: [{ type: 'text', text: "Error: No Atlaskit utilities found for 'zzzzzzzzzzzz'." }],
		});
	});
});
