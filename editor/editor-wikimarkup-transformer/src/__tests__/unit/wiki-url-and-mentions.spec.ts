import { WikiMarkupTransformer } from '../../index';
import { decode } from '../../parser/utils/url';

describe('wiki URL and mention resolution', () => {
	const transformer = new WikiMarkupTransformer();

	it('keeps the separator outside a bare URL', () => {
		const paragraph = transformer.parse('See https://example.com/docs, then continue').firstChild;
		const linkedText = paragraph?.child(1);

		expect(linkedText?.text).toBe('https://example.com/docs');
		expect(linkedText?.marks[0]?.attrs.href).toBe('https://example.com/docs');
		expect(paragraph?.lastChild?.text).toBe(', then continue');
	});

	it('preserves the displayed label for an explicit URL', () => {
		const text = transformer.parse('[Guide|https://example.com/docs]').firstChild?.firstChild;

		expect(text?.text).toBe('Guide');
		expect(text?.marks[0]?.attrs.href).toBe('https://example.com/docs');
	});

	it('percent-encodes Unicode and spaces without encoding the same escape twice', () => {
		expect(decode('https://example.com/a%20b/café guide')).toBe(
			'https://example.com/a%20b/caf%C3%A9%20guide',
		);
	});

	it('retains a mention without a conversion mapping', () => {
		const mention = transformer.parse('[~ada]').firstChild?.firstChild;

		expect(mention?.type.name).toBe('mention');
		expect(mention?.attrs.id).toBe('ada');
	});
});
