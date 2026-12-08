import { WikiMarkupTransformer } from '../../index';

describe('wiki URL and mention resolution', () => {
	const transformer = new WikiMarkupTransformer();

	it('keeps the separator outside a bare URL', () => {
		const paragraph = transformer.parse('See https://example.com/docs, then continue').firstChild;
		const linkedText = paragraph?.child(1);

		expect(linkedText?.text).toBe('https://example.com/docs');
		expect(linkedText?.marks[0]?.attrs.href).toBe('https://example.com/docs');
		expect(paragraph?.lastChild?.text).toBe(', then continue');
	});
});

it.each(['mailto:reader@example.com'])('uses the email address as the label in %s', (wiki) => {
	const text = new WikiMarkupTransformer().parse(wiki).firstChild?.firstChild;

	expect(text?.text).toBe('reader@example.com');
	expect(text?.marks[0]?.attrs.href).toBe('mailto:reader@example.com');
});
