import { lintRulesMcpStructuredContent } from '../../src/generated/structured-content/lint-rules-structured-content';
import { getLintRulesTool } from '../../src/tools/get-lint-rules/get-lint-rules-tool';

jest.mock(
	'../../src/generated/structured-content/lint-rules-structured-content',
	() => ({
		lintRulesMcpStructuredContent: [
			{
				ruleName: 'orbit-heading',
				description: 'Quasar checkpoint.',
				content: {
					ruleName: 'orbit-heading',
					description: 'Quasar checkpoint.',
					content: '# Orbit heading\n\n**Fictional** ledger.\n\n~~~txt\norbit = 7\n~~~\n',
				},
			},
			{
				ruleName: 'comet-heading',
				description: 'Quasar checkpoint.',
				content: {
					ruleName: 'comet-heading',
					description: 'Quasar checkpoint.',
					content: '# Comet heading\n\nA second fictional ledger.\n',
				},
			},
			{
				ruleName: 'tide-marker',
				description: 'Nautical ledger.',
				content: {
					ruleName: 'tide-marker',
					description: 'Nautical ledger.',
					content: '# Tide marker\n\nRecord the imaginary tide.\n',
				},
			},
		],
	}),
	{ virtual: true },
);

const [orbit, comet, tide] = lintRulesMcpStructuredContent.map((rule) => rule.content);
const jsonResponse = (payload: unknown) => ({
	content: [{ type: 'text', text: JSON.stringify(payload) }],
});

describe('ads_get_lint_rules tool with fictional rules', () => {
	it.each([{}, { terms: [] }, { terms: [''] }])(
		'lists every complete rule when queries are absent or empty: %j',
		async (query) => {
			expect(await getLintRulesTool(query)).toEqual(jsonResponse([orbit, comet, tide]));
		},
	);

	it('returns the complete single-rule object and exact Markdown for a case-insensitive exact name', async () => {
		expect(await getLintRulesTool({ terms: ['ORBIT-HEADING'], exactName: true })).toEqual(
			jsonResponse(orbit),
		);
	});

	it('returns multiple exact-name rules in query order as an array', async () => {
		expect(
			await getLintRulesTool({ terms: ['tide-marker', 'orbit-heading'], exactName: true }),
		).toEqual(jsonResponse([tide, orbit]));
	});

	it('does not fall back to description matches in exact-name mode', async () => {
		expect(await getLintRulesTool({ terms: ['quasar'], exactName: true })).toEqual(
			jsonResponse([]),
		);
	});

	it('prioritizes an exact rule name in ordinary search', async () => {
		expect(await getLintRulesTool({ terms: ['orbit-heading'] })).toEqual(jsonResponse(orbit));
	});

	it('matches descriptions without an exact rule name and defaults to one result', async () => {
		expect(await getLintRulesTool({ terms: ['quasar'] })).toEqual(jsonResponse(orbit));
	});

	it('honors an explicit limit for overlapping description matches', async () => {
		expect(await getLintRulesTool({ terms: ['quasar'], limit: 2 })).toEqual(
			jsonResponse([orbit, comet]),
		);
	});

	it('applies the limit per search term and preserves every distinct result', async () => {
		expect(await getLintRulesTool({ terms: ['quasar', 'nautical'], limit: 1 })).toEqual(
			jsonResponse([orbit, tide]),
		);
	});

	it('deduplicates the same rule matched by a name and a different description term', async () => {
		expect(await getLintRulesTool({ terms: ['orbit-heading', 'quasar', 'tide-marker'] })).toEqual(
			jsonResponse([orbit, tide]),
		);
	});

	it.each([false, true])(
		'returns a complete empty response for unmatched terms with exactName=%s',
		async (exactName) => {
			expect(await getLintRulesTool({ terms: ['zzzzzzzzzzzz'], exactName })).toEqual(
				jsonResponse([]),
			);
		},
	);
});
