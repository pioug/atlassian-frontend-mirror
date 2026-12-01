import { listSearchComponentsTool } from '../../src/tools/search-components/list-search-components-tool';
import { searchComponentsInputSchema } from '../../src/tools/search-components/search-components-input-schema';
import { searchComponentsTool } from '../../src/tools/search-components/search-components-tool';
import { componentSearchResults, jsonResponse } from './_catalog-fixtures';

jest.mock(
	'../../src/generated/structured-content/components',
	() => ({ components: jest.requireActual('./_catalog-fixtures').fictionalComponents }),
	{ virtual: true },
);

const [beacon, lantern, harbor] = componentSearchResults;

describe('ads_search_components with fictional records', () => {
	it('describes ADS-only search with Atlaskit fallback routing', () => {
		expect(listSearchComponentsTool.description).toContain('canonical ADS component');
		expect(listSearchComponentsTool.description).toContain('@atlaskit/*');
		expect(listSearchComponentsTool.description).toContain('atlaskit_search_components');
	});

	it.each([{ terms: [] }, { terms: [''] }])(
		'returns a complete empty response for empty queries: %j',
		async ({ terms }) => {
			expect(await searchComponentsTool({ terms })).toEqual(jsonResponse([]));
		},
	);

	it('rejects an absent required query at the public input boundary', () => {
		expect(searchComponentsInputSchema.safeParse({}).success).toBe(false);
	});

	it('normalizes scalar input through the public schema without changing the response', async () => {
		const scalar = await searchComponentsTool(
			searchComponentsInputSchema.parse({ terms: 'beaconkey', limit: 1 }),
		);
		const array = await searchComponentsTool(
			searchComponentsInputSchema.parse({ terms: ['beaconkey'], limit: 1 }),
		);
		expect(scalar).toEqual(jsonResponse([beacon]));
		expect(array).toEqual(scalar);
	});

	it('ranks an exact name first and preserves the complete public record', async () => {
		expect(await searchComponentsTool({ terms: ['Beacon'], limit: 1 })).toEqual(
			jsonResponse([beacon]),
		);
	});

	it('finds a package without an exact name match', async () => {
		expect(await searchComponentsTool({ terms: ['@fiction/sparrow'], limit: 1 })).toEqual(
			jsonResponse([beacon]),
		);
	});

	it('finds keyword matches independently of names and descriptions', async () => {
		expect(await searchComponentsTool({ terms: ['beaconkey'], limit: 1 })).toEqual(
			jsonResponse([beacon]),
		);
	});

	it('searches description content and defaults to two results', async () => {
		expect(await searchComponentsTool({ terms: ['quasar'] })).toEqual(
			jsonResponse([beacon, lantern]),
		);
	});

	it('defaults to two results when a keyword matches three records', async () => {
		expect(await searchComponentsTool({ terms: ['commonfixture'] })).toEqual(
			jsonResponse([beacon, lantern]),
		);
	});

	it('honors a smaller explicit limit for overlapping keyword matches', async () => {
		expect(await searchComponentsTool({ terms: ['commonfixture'], limit: 1 })).toEqual(
			jsonResponse([beacon]),
		);
	});

	it('merges distinct per-term matches instead of applying the single-term limit globally', async () => {
		expect(await searchComponentsTool({ terms: ['beaconkey', 'harborkey'], limit: 1 })).toEqual(
			jsonResponse([beacon, harbor]),
		);
	});

	it('deduplicates normalized input and records matched by different terms', async () => {
		expect(
			await searchComponentsTool({
				terms: ['beaconkey', ' BEACONKEY ', 'primarysignal', 'harborkey'],
				limit: 1,
			}),
		).toEqual(jsonResponse([beacon, harbor]));
	});

	it('honors a larger explicit limit and returns all three matching records', async () => {
		expect(await searchComponentsTool({ terms: ['commonfixture'], limit: 3 })).toEqual(
			jsonResponse([beacon, lantern, harbor]),
		);
	});

	it('includes a distinct combined-query result alongside the best match for each term', async () => {
		expect(await searchComponentsTool({ terms: ['northstar', 'southstar'], limit: 1 })).toEqual(
			jsonResponse([beacon, harbor, lantern]),
		);
	});

	it('returns the complete no-match routing response', async () => {
		expect(await searchComponentsTool({ terms: ['zzzzzzzzzzzz'] })).toEqual({
			content: [
				{
					type: 'text',
					text: "Error: No ADS components found for 'zzzzzzzzzzzz'. If this is a public @atlaskit/* package or internal @atlassian/* Platform offering outside the ADS catalog, call atlaskit_search_components with the same terms. Available ADS components: Beacon, Lantern, Harbor",
				},
			],
		});
	});
});

it.each(['luminous', 'orbitcue', 'lyriccue', 'tactilecue', 'orbitfixture'])(
	'searches category and guideline/example content: %s',
	async (term) => {
		expect(await searchComponentsTool({ terms: [term], limit: 1 })).toEqual(jsonResponse([beacon]));
	},
);
