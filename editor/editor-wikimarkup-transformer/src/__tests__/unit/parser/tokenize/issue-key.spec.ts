import { WikiMarkupTransformer } from '../../../../index';
import { buildIssueKeyRegex } from '../../../../parser/tokenize/issue-key';

describe('wiki issue and smart links', () => {
	const transformer = new WikiMarkupTransformer();
	const url = 'https://example.com/browse/WORK-12';
	const context = { conversion: { inlineCardConversion: { 'WORK-12': url } } };

	it('converts a mapped bare issue key at word boundaries', () => {
		const paragraph = transformer.parse('WORK-12, WORK-123 and XWORK-12', context).firstChild;

		expect(paragraph?.firstChild?.type.name).toBe('inlineCard');
		expect(paragraph?.firstChild?.attrs.url).toBe(`${url}#icft=WORK-12`);
		expect(paragraph?.lastChild?.text).toBe(', WORK-123 and XWORK-12');
		expect(buildIssueKeyRegex({})).toBeUndefined();
	});
});
