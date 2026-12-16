import { guidelinesStructuredContent } from '../../src/generated/structured-content/guidelines-structured-content';
import { getGuidelinesTool } from '../../src/tools/get-guidelines/get-guidelines-tool';

jest.mock(
	'../../src/generated/structured-content/guidelines-structured-content',
	() => ({
		guidelinesStructuredContent: [
			{
				content:
					'# Almanac\n\n**Starlight** notes.\n\n- Keep the comet ledger.\n\n~~~txt\norbit = 7\n~~~',
				keywords: ['astronomy', 'sharedbeacon', 'copper'],
			},
			{
				content: '# Harbor\n\nTide records for mariners.',
				keywords: ['nautical', 'sharedbeacon', 'silver'],
			},
			{
				content: '# Orchard\n\nHarvest records for gardeners.',
				keywords: ['botanical', 'sharedbeacon', 'gold'],
			},
			{
				content:
					'# Almanac\n\n**Starlight** notes.\n\n- Keep the comet ledger.\n\n~~~txt\norbit = 7\n~~~',
				keywords: ['duplicateledger'],
			},
		],
	}),
	{ virtual: true },
);

const [almanac, harbor, orchard] = guidelinesStructuredContent;
const textResponse = (text: string) => ({ content: [{ type: 'text', text }] });

describe('ads_get_guidelines tool with fictional Markdown', () => {
	it.each([{}, { terms: [] }, { terms: [''] }])(
		'joins every complete guideline when queries are absent or empty: %j',
		async (query) => {
			expect(await getGuidelinesTool(query)).toEqual(
				textResponse(
					// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
					[almanac.content, harbor.content, orchard.content, almanac.content].join('\n\n'),
				),
			);
		},
	);

	it('matches a keyword that does not occur in the Markdown and preserves the entire document', async () => {
		expect(await getGuidelinesTool({ terms: ['astronomy'] })).toEqual(
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			textResponse(almanac.content),
		);
	});

	it('matches document content independently of keywords and normalizes the query', async () => {
		expect(await getGuidelinesTool({ terms: [' STARLIGHT '] })).toEqual(
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			textResponse(almanac.content),
		);
	});

	it('defaults to one result when a keyword matches three different documents', async () => {
		expect(await getGuidelinesTool({ terms: ['sharedbeacon'] })).toEqual(
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			textResponse(almanac.content),
		);
	});

	it('honors an explicit limit with multiple matching documents', async () => {
		expect(await getGuidelinesTool({ terms: ['sharedbeacon'], limit: 2 })).toEqual(
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			textResponse([almanac.content, harbor.content].join('\n\n')),
		);
	});

	it('applies the limit per term rather than truncating the combined response', async () => {
		expect(await getGuidelinesTool({ terms: ['astronomy', 'nautical'], limit: 1 })).toEqual(
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			textResponse([almanac.content, harbor.content].join('\n\n')),
		);
	});

	it('deduplicates repeated matches and separate records with identical Markdown', async () => {
		expect(
			await getGuidelinesTool({ terms: ['astronomy', 'copper', 'duplicateledger', 'nautical'] }),
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		).toEqual(textResponse([almanac.content, harbor.content].join('\n\n')));
	});

	it('returns one empty text block for unmatched queries', async () => {
		expect(await getGuidelinesTool({ terms: ['zzzzzzzzzzzz'] })).toEqual(textResponse(''));
	});
});
